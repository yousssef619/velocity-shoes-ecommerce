const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

// Load local development settings without making them part of the browser bundle.
const envFile = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2');
    }
  }
}

const express = require('express');
const useWindowsAuth = (process.env.DB_AUTH || 'windows').toLowerCase() === 'windows';
const sql = useWindowsAuth ? require('mssql/msnodesqlv8') : require('mssql');
const app = express();
const isProduction = process.env.NODE_ENV === 'production';
const port = Number(process.env.PORT || process.env.API_PORT || 3000);
const host = process.env.API_HOST || (isProduction ? '0.0.0.0' : '127.0.0.1');
const databaseName = process.env.DB_NAME || 'velocity_db';
const adminUsername = process.env.ADMIN_USERNAME || '';
const adminPassword = process.env.ADMIN_PASSWORD || '';
const userUsername = process.env.USER_USERNAME || '';
const userPassword = process.env.USER_PASSWORD || '';
const adminSessionSecret = process.env.ADMIN_SESSION_SECRET || '';
const adminCookieName = 'velocity_admin_session';
const adminSessionLifetimeMs = 12 * 60 * 60 * 1000;
const adminLoginFailures = new Map();

if (isProduction && (!adminUsername || adminPassword.length < 12 || !userUsername || userPassword.length < 12 ||
    adminUsername === userUsername || Buffer.byteLength(adminSessionSecret) < 32)) {
  throw new Error('Production requires distinct ADMIN_USERNAME and USER_USERNAME values, passwords of at least 12 characters for both roles, and an ADMIN_SESSION_SECRET of at least 32 bytes.');
}

app.disable('x-powered-by');
if (isProduction) app.set('trust proxy', 1);
app.use(express.json({ limit: '100kb' }));

function safeEqual(left, right) {
  const leftBuffer = Buffer.from(String(left), 'utf8');
  const rightBuffer = Buffer.from(String(right), 'utf8');
  return leftBuffer.length === rightBuffer.length && crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

function sessionToken(username, role) {
  const payload = Buffer.from(JSON.stringify({ sub: username, role, exp: Date.now() + adminSessionLifetimeMs })).toString('base64url');
  const signature = crypto.createHmac('sha256', adminSessionSecret).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

function readSession(req) {
  const cookie = (req.headers.cookie || '').split(';').map((entry) => entry.trim())
    .find((entry) => entry.startsWith(`${adminCookieName}=`));
  if (!cookie) return null;
  const token = cookie.slice(adminCookieName.length + 1);
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra !== undefined) return null;
  const expected = crypto.createHmac('sha256', adminSessionSecret).update(payload).digest('base64url');
  if (!safeEqual(signature, expected)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (session.role !== 'admin' && session.role !== 'user') return null;
    const expectedUsername = session.role === 'admin' ? adminUsername : session.role === 'user' ? userUsername : '';
    return session.sub === expectedUsername && Number.isFinite(session.exp) && session.exp > Date.now()
      ? { username: session.sub, role: session.role }
      : null;
  } catch {
    return null;
  }
}

function requireAdmin(req, res, next) {
  res.setHeader('Cache-Control', 'no-store');
  const session = readSession(req);
  if (session?.role === 'admin') return next();
  return res.status(session ? 403 : 401).json({ message: 'سجّل الدخول كأدمن لعرض بيانات الإدارة.' });
}

function limitAdminLogin(req, res, next) {
  const now = Date.now();
  for (const [ip, attempt] of adminLoginFailures) {
    if (attempt.resetAt <= now) adminLoginFailures.delete(ip);
  }
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const attempt = adminLoginFailures.get(ip);
  if (attempt?.count >= 10 && attempt.resetAt > now) {
    res.setHeader('Retry-After', String(Math.ceil((attempt.resetAt - now) / 1000)));
    return res.status(429).json({ message: 'محاولات كثيرة. انتظر قليلًا ثم حاول مجددًا.' });
  }
  req.adminLoginIp = ip;
  return next();
}

app.get('/api/auth/session', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const session = readSession(req);
  res.json({ authenticated: Boolean(session), username: session?.username || null, role: session?.role || null });
});

app.get('/api/auth/demo-accounts', (_req, res) => {
  if (isProduction) return res.status(404).end();
  if (!adminUsername || !adminPassword || !userUsername || !userPassword) {
    return res.status(503).json({ message: 'أضف حسابات التجربة إلى ملف .env.' });
  }
  res.setHeader('Cache-Control', 'no-store');
  return res.json({
    admin: { username: adminUsername, password: adminPassword },
    user: { username: userUsername, password: userPassword },
  });
});

app.post('/api/auth/login', limitAdminLogin, (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const username = typeof req.body?.username === 'string' ? req.body.username : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const role = adminUsername && adminPassword && safeEqual(username, adminUsername) && safeEqual(password, adminPassword)
    ? 'admin'
    : userUsername && userPassword && safeEqual(username, userUsername) && safeEqual(password, userPassword)
      ? 'user'
      : null;
  if (!role) {
    const current = adminLoginFailures.get(req.adminLoginIp);
    adminLoginFailures.set(req.adminLoginIp, current && current.resetAt > Date.now()
      ? { count: current.count + 1, resetAt: current.resetAt }
      : { count: 1, resetAt: Date.now() + 15 * 60 * 1000 });
    return res.status(401).json({ message: 'اسم المستخدم أو كلمة المرور غير صحيحة.' });
  }
  adminLoginFailures.delete(req.adminLoginIp);
  const token = sessionToken(username, role);
  const secure = isProduction ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${adminCookieName}=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${Math.floor(adminSessionLifetimeMs / 1000)}${secure}`);
  return res.json({ authenticated: true, username, role });
});

app.post('/api/auth/logout', (_req, res) => {
  const secure = isProduction ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${adminCookieName}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${secure}`);
  res.status(204).end();
});

const dbConfig = {
  server: process.env.DB_SERVER || 'localhost',
  port: Number(process.env.DB_PORT || 1433),
  database: databaseName,
  connectionString: process.env.DB_CONNECTION_STRING || (useWindowsAuth
    ? `Driver={${process.env.DB_ODBC_DRIVER || 'ODBC Driver 17 for SQL Server'}};Server=${process.env.DB_PIPE || 'np:\\\\.\\pipe\\sql\\query'};Database=${databaseName};Trusted_Connection=Yes;Encrypt=No;`
    : undefined),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  driver: useWindowsAuth ? 'ODBC Driver 17 for SQL Server' : undefined,
  options: {
    trustedConnection: useWindowsAuth,
    encrypt: (process.env.DB_ENCRYPT || 'false').toLowerCase() === 'true',
    trustServerCertificate: (process.env.DB_TRUST_SERVER_CERTIFICATE || 'true').toLowerCase() === 'true',
  },
  pool: { max: 10, min: 0, idleTimeoutMillis: 30000 },
};

let poolPromise;
function getPool() {
  if (!useWindowsAuth && (!dbConfig.user || !dbConfig.password)) {
    throw new Error('Set DB_USER and DB_PASSWORD in .env before starting the API.');
  }
  if (!poolPromise) poolPromise = sql.connect(dbConfig).catch((error) => {
    poolPromise = undefined;
    throw error;
  });
  return poolPromise;
}

const categoryAliases = new Map([
  ['Running Shoes', 'Running'],
  ['Gym & Training', 'Sports'],
  ['Casual Footwear', 'Casual'],
  ['Sports Accessories', 'Accessories'],
  ['Limited Editions', 'Sneakers'],
]);
const placeholderImage = '/images/product-placeholder.svg';

function publicImage(imagePath) {
  if (!imagePath) return placeholderImage;
  const relativePath = imagePath.replace(/^[/\\]+/, '');
  const absolutePath = path.resolve(process.cwd(), 'public', relativePath);
  return absolutePath.startsWith(path.resolve(process.cwd(), 'public') + path.sep) && fs.existsSync(absolutePath)
    ? `/${relativePath.replaceAll('\\', '/')}`
    : placeholderImage;
}

app.get('/api/health', async (_req, res) => {
  try {
    await getPool();
    res.json({ status: 'ok', database: dbConfig.database });
  } catch (error) {
    res.status(503).json({ status: 'unavailable', message: isProduction ? 'Database unavailable' : error.message });
  }
});

app.get('/api/products', async (_req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT p.product_id, p.name, p.description, p.price, p.material, p.weight,
        p.cushioning, p.created_at, p.status, c.name AS category_name,
        b.name AS brand_name, v.variant_id, v.stock_quantity,
        s.size_value, s.size_system, co.name AS color_name, co.hex_code,
        pi.image_path, pi.is_primary, pi.display_order,
        COALESCE(rv.rating, 0) AS rating, COALESCE(rv.reviews_count, 0) AS reviews_count
      FROM dbo.product p
      INNER JOIN dbo.category c ON c.category_id = p.category_id
      INNER JOIN dbo.brand b ON b.brand_id = p.brand_id
      LEFT JOIN dbo.product_variant v ON v.product_id = p.product_id
      LEFT JOIN dbo.size s ON s.size_id = v.size_id
      LEFT JOIN dbo.color co ON co.color_id = v.color_id
      LEFT JOIN dbo.product_image pi ON pi.product_id = p.product_id
      OUTER APPLY (
        SELECT CAST(AVG(CAST(r.rating AS DECIMAL(4,2))) AS DECIMAL(4,2)) AS rating,
          COUNT(*) AS reviews_count
        FROM dbo.review r WHERE r.product_id = p.product_id
      ) rv
      WHERE p.status = 'active'
      ORDER BY p.product_id, pi.display_order, v.variant_id;
    `);

    const products = new Map();
    const seenVariants = new Set();
    for (const row of result.recordset) {
      let product = products.get(row.product_id);
      if (!product) {
        const category = categoryAliases.get(row.category_name) || row.category_name;
        product = {
          id: String(row.product_id), name: row.name, category, price: Number(row.price),
          rating: Number(row.rating), reviewsCount: row.reviews_count,
          description: row.description || '', image: '', images: [], colors: [], sizes: [],
          specs: [row.material, row.cushioning].filter(Boolean), brand: row.brand_name,
          stock: 0, isNew: false,
        };
        products.set(row.product_id, product);
      }
      if (row.variant_id !== null) {
        const variantKey = `${row.product_id}:${row.variant_id}`;
        if (!seenVariants.has(variantKey)) {
          product.stock += row.stock_quantity;
          seenVariants.add(variantKey);
        }
        if (row.size_system === 'EU' && /^\d+$/.test(row.size_value || '')) {
          const size = Number(row.size_value);
          if (!product.sizes.includes(size)) product.sizes.push(size);
        }
        if (row.color_name && !product.colors.some((color) => color.name === row.color_name)) {
          product.colors.push({ name: row.color_name, hex: row.hex_code });
        }
      }
      if (row.image_path && !product.images.includes(publicImage(row.image_path))) {
        const imagePath = publicImage(row.image_path);
        product.images.push(imagePath);
        if (row.is_primary || !product.image) product.image = imagePath;
      }
    }
    for (const product of products.values()) {
      if (!product.image) product.image = placeholderImage;
      if (!product.images.length) product.images.push(placeholderImage);
    }
    res.json([...products.values()]);
  } catch (error) {
    console.error('Could not load products from SQL Server:', error.message);
    res.status(503).json({ message: 'تعذر تحميل المنتجات من قاعدة البيانات.' });
  }
});

app.get('/api/coupons/validate', async (req, res) => {
  const code = String(req.query.code || '').trim().toUpperCase();
  const subtotal = Number(req.query.subtotal);
  if (!code || !Number.isFinite(subtotal) || subtotal < 0) {
    return res.status(400).json({ message: 'أدخل كود خصم صالحًا.' });
  }

  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('code', sql.VarChar(50), code)
      .input('subtotal', sql.Decimal(10, 2), subtotal)
      .query(`
        SELECT TOP (1) code, discount_type AS discountType,
          discount_value AS discountValue, minimum_order_amount AS minimumOrderAmount
        FROM dbo.coupon
        WHERE UPPER(code) = @code AND status = 'active'
          AND start_date <= SYSDATETIME() AND expiry_date >= SYSDATETIME()
          AND minimum_order_amount <= @subtotal;
      `);
    if (!result.recordset.length) {
      return res.status(404).json({ message: 'الكود غير صالح أو لم يصل الطلب للحد الأدنى.' });
    }
    res.json(result.recordset[0]);
  } catch (error) {
    console.error('Could not validate coupon:', error.message);
    res.status(503).json({ message: 'تعذر التحقق من كود الخصم من قاعدة البيانات.' });
  }
});

app.post('/api/orders', async (req, res) => {
  const shipping = req.body?.shipping;
  const items = req.body?.items;
  const paymentMethod = req.body?.paymentMethod;
  const couponCode = String(req.body?.couponCode || '').trim().toUpperCase();
  const requiredShippingFields = ['firstName', 'lastName', 'street', 'city', 'state', 'zip', 'phone'];

  if (!shipping || requiredShippingFields.some((field) => typeof shipping[field] !== 'string' || !shipping[field].trim()) ||
      !Array.isArray(items) || items.length === 0 || items.length > 50 ||
      !['credit_card', 'cash_on_delivery'].includes(paymentMethod)) {
    return res.status(400).json({ message: 'راجع بيانات الشحن وطريقة الدفع والمنتجات في السلة.' });
  }

  const cleanShipping = Object.fromEntries(requiredShippingFields.map((field) => [field, shipping[field].trim()]));
  if (cleanShipping.firstName.length > 100 || cleanShipping.lastName.length > 100 ||
      cleanShipping.street.length > 200 || cleanShipping.city.length > 100 ||
      cleanShipping.state.length > 100 || cleanShipping.zip.length > 20 || cleanShipping.phone.length > 30) {
    return res.status(400).json({ message: 'أحد حقول عنوان الشحن أطول من المسموح.' });
  }

  const cleanItems = [];
  for (const item of items) {
    const productId = Number(item?.productId);
    const quantity = Number(item?.quantity);
    const size = item?.size === null || item?.size === undefined ? null : Number(item.size);
    const color = typeof item?.color === 'string' ? item.color.trim() : '';
    if (!Number.isInteger(productId) || productId < 1 || !Number.isInteger(quantity) || quantity < 1 || quantity > 50 ||
        (size !== null && (!Number.isFinite(size) || size < 0 || size > 100)) || color.length > 50) {
      return res.status(400).json({ message: 'بيانات أحد المنتجات في السلة غير صالحة.' });
    }
    cleanItems.push({ productId, quantity, size, color: color || null });
  }

  let transaction;
  let transactionStarted = false;
  try {
    const pool = await getPool();
    transaction = new sql.Transaction(pool);
    await transaction.begin(sql.ISOLATION_LEVEL.SERIALIZABLE);
    transactionStarted = true;

    const groupedItems = new Map();
    for (const item of cleanItems) {
      const result = await new sql.Request(transaction)
        .input('productId', sql.Int, item.productId)
        .input('size', sql.Decimal(8, 2), item.size)
        .input('color', sql.NVarChar(50), item.color)
        .input('quantity', sql.Int, item.quantity)
        .query(`
          SELECT TOP (1) v.variant_id AS variantId, v.stock_quantity AS stockQuantity,
            p.price, p.name AS productName, s.size_system AS sizeSystem
          FROM dbo.product_variant v WITH (UPDLOCK, HOLDLOCK)
          INNER JOIN dbo.product p ON p.product_id = v.product_id AND p.status = 'active'
          LEFT JOIN dbo.size s ON s.size_id = v.size_id
          LEFT JOIN dbo.color c ON c.color_id = v.color_id
          WHERE p.product_id = @productId
            AND (@color IS NULL OR c.name = @color)
            AND (COALESCE(s.size_system, '') <> 'EU' OR TRY_CONVERT(DECIMAL(8,2), s.size_value) = @size)
          ORDER BY CASE WHEN v.stock_quantity >= @quantity THEN 0 ELSE 1 END, v.variant_id;
        `);
      const variant = result.recordset[0];
      if (!variant) {
        const unavailable = new Error('أحد المنتجات أو المقاسات في السلة لم يعد متاحًا. حدّث السلة وحاول مرة أخرى.');
        unavailable.statusCode = 409;
        throw unavailable;
      }
      const existing = groupedItems.get(variant.variantId);
      if (existing) existing.quantity += item.quantity;
      else groupedItems.set(variant.variantId, {
        variantId: variant.variantId,
        stockQuantity: variant.stockQuantity,
        price: Number(variant.price),
        productName: variant.productName,
        quantity: item.quantity,
      });
    }

    const orderItems = [...groupedItems.values()];
    for (const item of orderItems) {
      if (item.quantity > item.stockQuantity) {
        const unavailable = new Error(`الكمية المتاحة من ${item.productName} أقل من الكمية المطلوبة.`);
        unavailable.statusCode = 409;
        throw unavailable;
      }
    }

    const subtotal = Number(orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2));
    const taxAmount = Number((subtotal * 0.08).toFixed(2));
    const shippingCost = subtotal >= 5000 ? 0 : 150;
    let discountAmount = 0;
    let couponId = null;
    if (couponCode) {
      const couponResult = await new sql.Request(transaction)
        .input('code', sql.VarChar(50), couponCode)
        .query(`
          SELECT TOP (1) coupon_id AS couponId, discount_type AS discountType,
            discount_value AS discountValue, minimum_order_amount AS minimumOrderAmount
          FROM dbo.coupon WITH (UPDLOCK, HOLDLOCK)
          WHERE UPPER(code) = @code AND status = 'active'
            AND start_date <= SYSDATETIME() AND expiry_date >= SYSDATETIME();
        `);
      const coupon = couponResult.recordset[0];
      if (!coupon || subtotal < Number(coupon.minimumOrderAmount)) {
        const invalidCoupon = new Error('كود الخصم انتهى أو لم يعد مستوفيًا للحد الأدنى للطلب.');
        invalidCoupon.statusCode = 400;
        throw invalidCoupon;
      }
      couponId = coupon.couponId;
      discountAmount = coupon.discountType === 'percentage'
        ? Number((subtotal * Number(coupon.discountValue) / 100).toFixed(2))
        : Number(coupon.discountValue);
      discountAmount = Math.min(subtotal, discountAmount);
    }
    const totalAmount = Number((subtotal - discountAmount + taxAmount + shippingCost).toFixed(2));

    const guestId = crypto.randomUUID();
    const passwordHash = crypto.createHash('sha256').update(crypto.randomBytes(64)).digest('hex');
    const customerResult = await new sql.Request(transaction)
      .input('firstName', sql.NVarChar(100), cleanShipping.firstName)
      .input('lastName', sql.NVarChar(100), cleanShipping.lastName)
      .input('email', sql.NVarChar(150), `guest+${guestId}@orders.velocity.local`)
      .input('passwordHash', sql.NVarChar(255), passwordHash)
      .input('phone', sql.NVarChar(30), cleanShipping.phone)
      .query(`
        INSERT INTO dbo.customer (first_name, last_name, email, password_hash, phone, status)
        OUTPUT INSERTED.customer_id AS customerId
        VALUES (@firstName, @lastName, @email, @passwordHash, @phone, 'active');
      `);
    const customerId = customerResult.recordset[0].customerId;

    const addressResult = await new sql.Request(transaction)
      .input('customerId', sql.Int, customerId)
      .input('street', sql.NVarChar(200), cleanShipping.street)
      .input('city', sql.NVarChar(100), cleanShipping.city)
      .input('state', sql.NVarChar(100), cleanShipping.state)
      .input('postalCode', sql.VarChar(20), cleanShipping.zip)
      .query(`
        INSERT INTO dbo.address (customer_id, street, city, state, postal_code, country)
        OUTPUT INSERTED.address_id AS addressId
        VALUES (@customerId, @street, @city, @state, @postalCode, N'Egypt');
      `);
    const addressId = addressResult.recordset[0].addressId;

    const orderResult = await new sql.Request(transaction)
      .input('customerId', sql.Int, customerId)
      .input('addressId', sql.Int, addressId)
      .input('couponId', sql.Int, couponId)
      .input('subtotal', sql.Decimal(10, 2), subtotal)
      .input('discountAmount', sql.Decimal(10, 2), discountAmount)
      .input('taxAmount', sql.Decimal(10, 2), taxAmount)
      .input('shippingCost', sql.Decimal(10, 2), shippingCost)
      .input('totalAmount', sql.Decimal(10, 2), totalAmount)
      .query(`
        INSERT INTO dbo.[order] (customer_id, address_id, coupon_id, status, subtotal, discount_amount, tax_amount, shipping_cost, total_amount)
        OUTPUT INSERTED.order_id AS orderId
        VALUES (@customerId, @addressId, @couponId, 'pending', @subtotal, @discountAmount, @taxAmount, @shippingCost, @totalAmount);
      `);
    const orderId = orderResult.recordset[0].orderId;

    for (const item of orderItems) {
      const lineSubtotal = Number((item.price * item.quantity).toFixed(2));
      await new sql.Request(transaction)
        .input('orderId', sql.Int, orderId)
        .input('variantId', sql.Int, item.variantId)
        .input('quantity', sql.Int, item.quantity)
        .input('unitPrice', sql.Decimal(10, 2), item.price)
        .input('lineSubtotal', sql.Decimal(10, 2), lineSubtotal)
        .query(`
          INSERT INTO dbo.order_item (order_id, variant_id, quantity, unit_price, subtotal)
          VALUES (@orderId, @variantId, @quantity, @unitPrice, @lineSubtotal);
        `);
      await new sql.Request(transaction)
        .input('variantId', sql.Int, item.variantId)
        .input('quantity', sql.Int, item.quantity)
        .query('UPDATE dbo.product_variant SET stock_quantity = stock_quantity - @quantity WHERE variant_id = @variantId;');
    }

    await new sql.Request(transaction)
      .input('orderId', sql.Int, orderId)
      .input('paymentMethod', sql.VarChar(30), paymentMethod)
      .input('amount', sql.Decimal(10, 2), totalAmount)
      .query(`
        INSERT INTO dbo.payment (order_id, payment_method, amount, payment_status)
        VALUES (@orderId, @paymentMethod, @amount, 'pending');
      `);

    await transaction.commit();
    transactionStarted = false;
    res.status(201).json({
      orderId,
      orderReference: `VEL-${String(orderId).padStart(6, '0')}`,
      subtotal,
      discountAmount,
      taxAmount,
      shippingCost,
      totalAmount,
      paymentStatus: 'pending',
    });
  } catch (error) {
    if (transactionStarted) {
      try { await transaction.rollback(); } catch { /* transaction may already have rolled back */ }
    }
    console.error('Could not create order:', error.message);
    res.status(error.statusCode || 503).json({ message: error.message || 'تعذر حفظ الطلب في قاعدة البيانات.' });
  }
});

app.get('/api/orders', requireAdmin, async (_req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT TOP (200)
        o.order_id AS id,
        CONCAT('VEL-', RIGHT(CONCAT('000000', o.order_id), 6)) AS orderReference,
        o.order_date AS orderDate,
        o.status AS orderStatus,
        o.subtotal,
        o.discount_amount AS discountAmount,
        o.tax_amount AS taxAmount,
        o.shipping_cost AS shippingCost,
        o.total_amount AS totalAmount,
        CONCAT(c.first_name, N' ', c.last_name) AS customerName,
        c.phone,
        a.city,
        pay.payment_method AS paymentMethod,
        pay.payment_status AS paymentStatus,
        COALESCE(items.itemCount, 0) AS itemCount
      FROM dbo.[order] o
      INNER JOIN dbo.customer c ON c.customer_id = o.customer_id
      INNER JOIN dbo.address a ON a.address_id = o.address_id
      OUTER APPLY (
        SELECT TOP (1) payment_method, payment_status
        FROM dbo.payment p WHERE p.order_id = o.order_id
        ORDER BY p.payment_id DESC
      ) pay
      OUTER APPLY (
        SELECT COUNT(*) AS itemCount FROM dbo.order_item oi WHERE oi.order_id = o.order_id
      ) items
      ORDER BY o.order_date DESC, o.order_id DESC;
    `);
    res.json(result.recordset);
  } catch (error) {
    console.error('Could not load orders from SQL Server:', error.message);
    res.status(503).json({ message: 'تعذر تحميل الطلبات والمدفوعات من قاعدة البيانات.' });
  }
});

app.get('/api/customers', requireAdmin, async (_req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT TOP (200)
        c.customer_id AS id,
        c.first_name AS firstName,
        c.last_name AS lastName,
        c.email,
        c.phone,
        c.status,
        c.created_at AS createdAt,
        COUNT(DISTINCT o.order_id) AS orderCount
      FROM dbo.customer c
      LEFT JOIN dbo.[order] o ON o.customer_id = c.customer_id
      GROUP BY c.customer_id, c.first_name, c.last_name, c.email, c.phone, c.status, c.created_at
      ORDER BY c.created_at DESC, c.customer_id DESC;
    `);
    res.json(result.recordset);
  } catch (error) {
    console.error('Could not load customers from SQL Server:', error.message);
    res.status(503).json({ message: 'تعذر تحميل العملاء من قاعدة البيانات.' });
  }
});

if (isProduction) {
  const browserBuild = path.resolve(process.cwd(), 'dist/shoes-ecommerce/browser');
  app.use(express.static(browserBuild, { index: false, maxAge: '1h' }));
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(browserBuild, 'index.html'), (error) => {
      if (error) next(error);
    });
  });
}

app.listen(port, host, () => console.log(`Velocity API listening on ${host}:${port}`));

USE master;
GO
IF DB_ID(N'velocity_db') IS NOT NULL
BEGIN
    EXEC(N'IF EXISTS (SELECT 1 FROM velocity_db.sys.tables WHERE name = N''customer'') THROW 50000, ''velocity_db already contains catalog tables; setup refused.'', 1;');
END
GO
IF DB_ID(N'velocity_db') IS NULL
    EXEC(N'CREATE DATABASE velocity_db');
GO
USE velocity_db;
GO

-- 1. Customers
CREATE TABLE customer (
    customer_id   INT IDENTITY(1,1) PRIMARY KEY,
    first_name    NVARCHAR(100) NOT NULL,
    last_name     NVARCHAR(100) NOT NULL,
    email         NVARCHAR(150) NOT NULL,
    password_hash NVARCHAR(255) NOT NULL,
    phone         NVARCHAR(30)  NULL,
    created_at    DATETIME2     NOT NULL DEFAULT GETDATE(),
    status        VARCHAR(20)   NOT NULL DEFAULT 'active',
    CONSTRAINT uq_customer_email UNIQUE (email),
    CONSTRAINT chk_customer_status CHECK (status IN ('active', 'inactive', 'suspended'))
);
GO

-- 2. Admins
CREATE TABLE admin (
    admin_id      INT IDENTITY(1,1) PRIMARY KEY,
    first_name    NVARCHAR(100) NOT NULL,
    last_name     NVARCHAR(100) NOT NULL,
    email         NVARCHAR(150) NOT NULL,
    password_hash NVARCHAR(255) NOT NULL,
    role          VARCHAR(50)   NOT NULL DEFAULT 'manager',
    status        VARCHAR(20)   NOT NULL DEFAULT 'active',
    CONSTRAINT uq_admin_email UNIQUE (email),
    CONSTRAINT chk_admin_status CHECK (status IN ('active', 'inactive', 'suspended'))
);
GO

-- 3. Categories
CREATE TABLE category (
    category_id INT IDENTITY(1,1) PRIMARY KEY,
    name        NVARCHAR(100) NOT NULL,
    description NVARCHAR(MAX) NULL,
    image_path  NVARCHAR(255) NULL,
    CONSTRAINT uq_category_name UNIQUE (name)
);
GO

-- 4. Brands
CREATE TABLE brand (
    brand_id    INT IDENTITY(1,1) PRIMARY KEY,
    name        NVARCHAR(100) NOT NULL,
    description NVARCHAR(MAX) NULL,
    CONSTRAINT uq_brand_name UNIQUE (name)
);
GO

-- 5. Sizes
CREATE TABLE size (
    size_id     INT IDENTITY(1,1) PRIMARY KEY,
    size_value  VARCHAR(30)   NOT NULL,
    size_system VARCHAR(30)   NOT NULL DEFAULT 'EU',
    CONSTRAINT uq_size_value_system UNIQUE (size_value, size_system)
);
GO

-- 6. Colors
CREATE TABLE color (
    color_id INT IDENTITY(1,1) PRIMARY KEY,
    name     NVARCHAR(50) NOT NULL,
    hex_code CHAR(7)      NOT NULL,
    CONSTRAINT uq_color_name UNIQUE (name),
    CONSTRAINT chk_color_hex CHECK (hex_code LIKE '#[0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f]')
);
GO

-- 7. Coupons
CREATE TABLE coupon (
    coupon_id            INT IDENTITY(1,1) PRIMARY KEY,
    code                 VARCHAR(50)    NOT NULL,
    discount_type        VARCHAR(20)    NOT NULL,
    discount_value       DECIMAL(10,2)  NOT NULL,
    minimum_order_amount DECIMAL(10,2)  NOT NULL DEFAULT 0.00,
    start_date           DATETIME2      NOT NULL,
    expiry_date          DATETIME2      NOT NULL,
    status               VARCHAR(20)    NOT NULL DEFAULT 'active',
    CONSTRAINT uq_coupon_code UNIQUE (code),
    CONSTRAINT chk_coupon_type CHECK (discount_type IN ('percentage', 'fixed')),
    CONSTRAINT chk_coupon_discount_val CHECK (discount_value > 0),
    CONSTRAINT chk_coupon_min_order CHECK (minimum_order_amount >= 0),
    CONSTRAINT chk_coupon_dates CHECK (expiry_date >= start_date),
    CONSTRAINT chk_coupon_status CHECK (status IN ('active', 'inactive', 'expired'))
);
GO

-- 8. Customer Addresses
CREATE TABLE address (
    address_id  INT IDENTITY(1,1) PRIMARY KEY,
    customer_id INT           NOT NULL,
    street      NVARCHAR(200) NOT NULL,
    apartment   NVARCHAR(100) NULL,
    city        NVARCHAR(100) NOT NULL,
    state       NVARCHAR(100) NULL,
    postal_code VARCHAR(20)   NULL,
    country     NVARCHAR(100) NOT NULL DEFAULT 'Egypt',
    is_default  BIT           NOT NULL DEFAULT 0,
    CONSTRAINT fk_address_customer FOREIGN KEY (customer_id)
        REFERENCES customer (customer_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);
GO

-- 9. Products
CREATE TABLE product (
    product_id  INT IDENTITY(1,1) PRIMARY KEY,
    category_id INT           NOT NULL,
    brand_id    INT           NOT NULL,
    admin_id    INT           NULL,
    name        NVARCHAR(200) NOT NULL,
    description NVARCHAR(MAX) NULL,
    price       DECIMAL(10,2) NOT NULL,
    material    NVARCHAR(100) NULL,
    weight      DECIMAL(6,2)  NULL,
    cushioning  NVARCHAR(100) NULL,
    created_at  DATETIME2     NOT NULL DEFAULT GETDATE(),
    status      VARCHAR(20)   NOT NULL DEFAULT 'active',
    CONSTRAINT chk_product_price CHECK (price >= 0),
    CONSTRAINT chk_product_weight CHECK (weight IS NULL OR weight > 0),
    CONSTRAINT chk_product_status CHECK (status IN ('active', 'inactive', 'out_of_stock')),
    CONSTRAINT fk_product_category FOREIGN KEY (category_id)
        REFERENCES category (category_id)
        ON DELETE NO ACTION ON UPDATE CASCADE,
    CONSTRAINT fk_product_brand FOREIGN KEY (brand_id)
        REFERENCES brand (brand_id)
        ON DELETE NO ACTION ON UPDATE CASCADE,
    CONSTRAINT fk_product_admin FOREIGN KEY (admin_id)
        REFERENCES admin (admin_id)
        ON DELETE NO ACTION ON UPDATE CASCADE
);
GO

-- 10. Product Variants
CREATE TABLE product_variant (
    variant_id     INT IDENTITY(1,1) PRIMARY KEY,
    product_id     INT          NOT NULL,
    size_id        INT          NULL,
    color_id       INT          NULL,
    sku            VARCHAR(100) NOT NULL,
    stock_quantity INT          NOT NULL DEFAULT 0,
    CONSTRAINT uq_variant_sku UNIQUE (sku),
    CONSTRAINT chk_variant_stock CHECK (stock_quantity >= 0),
    CONSTRAINT fk_variant_product FOREIGN KEY (product_id)
        REFERENCES product (product_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_variant_size FOREIGN KEY (size_id)
        REFERENCES size (size_id)
        ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_variant_color FOREIGN KEY (color_id)
        REFERENCES color (color_id)
        ON DELETE SET NULL ON UPDATE CASCADE
);
GO

-- 11. Product Images
CREATE TABLE product_image (
    image_id      INT IDENTITY(1,1) PRIMARY KEY,
    product_id    INT           NOT NULL,
    color_id      INT           NULL,
    image_path    NVARCHAR(255) NOT NULL,
    is_primary    BIT           NOT NULL DEFAULT 0,
    display_order INT           NOT NULL DEFAULT 1,
    CONSTRAINT chk_image_display_order CHECK (display_order >= 0),
    CONSTRAINT fk_image_product FOREIGN KEY (product_id)
        REFERENCES product (product_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_image_color FOREIGN KEY (color_id)
        REFERENCES color (color_id)
        ON DELETE SET NULL ON UPDATE CASCADE
);
GO

-- 12. Carts
CREATE TABLE cart (
    cart_id     INT IDENTITY(1,1) PRIMARY KEY,
    customer_id INT       NOT NULL,
    coupon_id   INT       NULL,
    created_at  DATETIME2 NOT NULL DEFAULT GETDATE(),
    updated_at  DATETIME2 NOT NULL DEFAULT GETDATE(),
    CONSTRAINT uq_cart_customer UNIQUE (customer_id),
    CONSTRAINT fk_cart_customer FOREIGN KEY (customer_id)
        REFERENCES customer (customer_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_cart_coupon FOREIGN KEY (coupon_id)
        REFERENCES coupon (coupon_id)
        ON DELETE SET NULL ON UPDATE CASCADE
);
GO

-- 13. Cart Items
CREATE TABLE cart_item (
    cart_item_id INT IDENTITY(1,1) PRIMARY KEY,
    cart_id      INT       NOT NULL,
    variant_id   INT       NOT NULL,
    quantity     INT       NOT NULL DEFAULT 1,
    added_at     DATETIME2 NOT NULL DEFAULT GETDATE(),
    CONSTRAINT uq_cart_variant UNIQUE (cart_id, variant_id),
    CONSTRAINT chk_cart_item_qty CHECK (quantity > 0),
    CONSTRAINT fk_cart_item_cart FOREIGN KEY (cart_id)
        REFERENCES cart (cart_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_cart_item_variant FOREIGN KEY (variant_id)
        REFERENCES product_variant (variant_id)
        ON DELETE CASCADE ON UPDATE CASCADE
);
GO

-- 14. Orders
CREATE TABLE [order] (
    order_id        INT IDENTITY(1,1) PRIMARY KEY,
    customer_id     INT           NOT NULL,
    address_id      INT           NOT NULL,
    coupon_id       INT           NULL,
    order_date      DATETIME2     NOT NULL DEFAULT GETDATE(),
    status          VARCHAR(25)   NOT NULL DEFAULT 'pending',
    subtotal        DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    discount_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    tax_amount      DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    shipping_cost   DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    total_amount    DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    CONSTRAINT chk_order_status CHECK (status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded')),
    CONSTRAINT chk_order_subtotal CHECK (subtotal >= 0),
    CONSTRAINT chk_order_discount CHECK (discount_amount >= 0),
    CONSTRAINT chk_order_tax CHECK (tax_amount >= 0),
    CONSTRAINT chk_order_shipping CHECK (shipping_cost >= 0),
    CONSTRAINT chk_order_total CHECK (total_amount >= 0),
    CONSTRAINT fk_order_customer FOREIGN KEY (customer_id)
        REFERENCES customer (customer_id)
        ON DELETE NO ACTION ON UPDATE CASCADE,
    CONSTRAINT fk_order_address FOREIGN KEY (address_id)
        REFERENCES address (address_id)
        ON DELETE NO ACTION ON UPDATE NO ACTION,
    CONSTRAINT fk_order_coupon FOREIGN KEY (coupon_id)
        REFERENCES coupon (coupon_id)
        ON DELETE SET NULL ON UPDATE CASCADE
);
GO

-- 15. Order Items
CREATE TABLE order_item (
    order_item_id INT IDENTITY(1,1) PRIMARY KEY,
    order_id      INT           NOT NULL,
    variant_id    INT           NOT NULL,
    quantity      INT           NOT NULL,
    unit_price    DECIMAL(10,2) NOT NULL,
    subtotal      DECIMAL(10,2) NOT NULL,
    CONSTRAINT uq_order_variant UNIQUE (order_id, variant_id),
    CONSTRAINT chk_order_item_qty CHECK (quantity > 0),
    CONSTRAINT chk_order_item_price CHECK (unit_price >= 0),
    CONSTRAINT chk_order_item_subtotal CHECK (subtotal >= 0),
    CONSTRAINT fk_order_item_order FOREIGN KEY (order_id)
        REFERENCES [order] (order_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_order_item_variant FOREIGN KEY (variant_id)
        REFERENCES product_variant (variant_id)
        ON DELETE NO ACTION ON UPDATE CASCADE
);
GO

-- 16. Payments
CREATE TABLE payment (
    payment_id            INT IDENTITY(1,1) PRIMARY KEY,
    order_id              INT           NOT NULL,
    payment_method        VARCHAR(30)   NOT NULL,
    amount                DECIMAL(10,2) NOT NULL,
    payment_status        VARCHAR(20)   NOT NULL DEFAULT 'pending',
    payment_date          DATETIME2     NULL,
    transaction_reference NVARCHAR(120) NULL,
    CONSTRAINT chk_payment_method CHECK (payment_method IN ('credit_card', 'debit_card', 'cash_on_delivery', 'wallet')),
    CONSTRAINT chk_payment_amount CHECK (amount >= 0),
    CONSTRAINT chk_payment_status CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
    CONSTRAINT fk_payment_order FOREIGN KEY (order_id)
        REFERENCES [order] (order_id)
        ON DELETE NO ACTION ON UPDATE CASCADE
);
GO

-- 17. Reviews
CREATE TABLE review (
    review_id   INT IDENTITY(1,1) PRIMARY KEY,
    customer_id INT           NOT NULL,
    product_id  INT           NOT NULL,
    rating      TINYINT       NOT NULL,
    title       NVARCHAR(150) NULL,
    comment     NVARCHAR(MAX) NULL,
    review_date DATETIME2     NOT NULL DEFAULT GETDATE(),
    CONSTRAINT chk_review_rating CHECK (rating BETWEEN 1 AND 5),
    CONSTRAINT fk_review_customer FOREIGN KEY (customer_id)
        REFERENCES customer (customer_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_review_product FOREIGN KEY (product_id)
        REFERENCES product (product_id)
        ON DELETE NO ACTION ON UPDATE CASCADE
);
GO

CREATE INDEX idx_customer_email ON customer (email);
CREATE INDEX idx_product_name   ON product (name);
CREATE INDEX idx_order_date     ON [order] (order_date);
CREATE INDEX idx_product_price  ON product (price);
CREATE INDEX idx_order_customer ON [order] (customer_id);
GO

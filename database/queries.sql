USE velocity_db;
GO

-- ==========================================================
-- VIEW: Order Details Summary
-- Explanation: Combines order, customer, shipping city, coupon,
-- and payment info into a clean reporting view.
-- ==========================================================
CREATE OR ALTER VIEW vw_order_details_summary AS
SELECT
    o.order_id,
    o.order_date,
    o.status AS order_status,
    CONCAT(c.first_name, N' ', c.last_name) AS customer_name,
    c.email AS customer_email,
    a.city AS shipping_city,
    cp.code AS coupon_code,
    o.subtotal,
    o.discount_amount,
    o.tax_amount,
    o.shipping_cost,
    o.total_amount,
    p.payment_method,
    p.payment_status
FROM [order] o
INNER JOIN customer c ON o.customer_id = c.customer_id
INNER JOIN address a  ON o.address_id = a.address_id
LEFT JOIN coupon cp   ON o.coupon_id = cp.coupon_id
LEFT JOIN payment p   ON o.order_id = p.order_id;
GO

-- ==========================================================
-- TRIGGER: Decrease Variant Stock After Order Item Insert
-- Explanation: Automatically deducts ordered quantity from
-- product_variant.stock_quantity and prevents negative stock.
-- ==========================================================
CREATE OR ALTER TRIGGER trg_order_item_decrease_stock
ON order_item
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (
        SELECT 1
        FROM inserted i
        INNER JOIN product_variant pv ON i.variant_id = pv.variant_id
        WHERE pv.stock_quantity < i.quantity
    )
    BEGIN
        RAISERROR(N'Insufficient stock quantity for one or more ordered product variants.', 16, 1);
        ROLLBACK TRANSACTION;
        RETURN;
    END;

    UPDATE pv
    SET pv.stock_quantity = pv.stock_quantity - i.quantity
    FROM product_variant pv
    INNER JOIN inserted i ON pv.variant_id = i.variant_id;
END;
GO

-- ==========================================================
-- Q01: Top 5 Best-Selling Products by Quantity Sold
-- Uses: Multi-table JOIN, GROUP BY, TOP 5
-- ==========================================================
SELECT TOP 5
    p.product_id,
    p.name AS product_name,
    b.name AS brand_name,
    c.name AS category_name,
    SUM(oi.quantity) AS total_units_sold,
    SUM(oi.subtotal) AS gross_item_sales
FROM order_item oi
INNER JOIN product_variant pv ON oi.variant_id = pv.variant_id
INNER JOIN product p          ON pv.product_id = p.product_id
INNER JOIN brand b            ON p.brand_id = b.brand_id
INNER JOIN category c         ON p.category_id = c.category_id
GROUP BY p.product_id, p.name, b.name, c.name
ORDER BY total_units_sold DESC, gross_item_sales DESC;
GO

-- ==========================================================
-- Q02: Monthly Revenue Report
-- Uses: GROUP BY with YEAR/MONTH, aggregate SUM and COUNT
-- ==========================================================
SELECT
    YEAR(o.order_date)  AS order_year,
    MONTH(o.order_date) AS order_month,
    COUNT(o.order_id)   AS orders_count,
    SUM(o.subtotal)     AS gross_subtotal,
    SUM(o.discount_amount) AS total_discounts,
    SUM(o.total_amount) AS net_revenue
FROM [order] o
WHERE o.status <> 'cancelled'
GROUP BY YEAR(o.order_date), MONTH(o.order_date)
ORDER BY order_year, order_month;
GO

-- ==========================================================
-- Q03: Customers With No Orders
-- Uses: LEFT JOIN and IS NULL filter
-- ==========================================================
SELECT
    c.customer_id,
    CONCAT(c.first_name, N' ', c.last_name) AS customer_name,
    c.email,
    c.status
FROM customer c
LEFT JOIN [order] o ON c.customer_id = o.customer_id
WHERE o.order_id IS NULL
ORDER BY c.customer_id;
GO

-- ==========================================================
-- Q04: Low-Stock Product Variants (Stock <= 5)
-- Uses: JOIN across product, product_variant, size, and color
-- ==========================================================
SELECT
    pv.variant_id,
    pv.sku,
    p.name AS product_name,
    s.size_value,
    cl.name AS color_name,
    pv.stock_quantity
FROM product_variant pv
INNER JOIN product p ON pv.product_id = p.product_id
LEFT JOIN size s     ON pv.size_id = s.size_id
LEFT JOIN color cl   ON pv.color_id = cl.color_id
WHERE pv.stock_quantity <= 5
ORDER BY pv.stock_quantity ASC, p.name;
GO

-- ==========================================================
-- Q05: High-Value Customers (Total Spending > 6000)
-- Uses: JOIN, GROUP BY, and HAVING
-- ==========================================================
SELECT
    c.customer_id,
    CONCAT(c.first_name, N' ', c.last_name) AS customer_name,
    COUNT(o.order_id) AS total_orders,
    SUM(o.total_amount) AS total_spent
FROM customer c
INNER JOIN [order] o ON c.customer_id = o.customer_id
WHERE o.status <> 'cancelled'
GROUP BY c.customer_id, c.first_name, c.last_name
HAVING SUM(o.total_amount) > 6000.00
ORDER BY total_spent DESC;
GO

-- ==========================================================
-- Q06: Products Priced Above Average Product Price
-- Uses: Scalar Subquery
-- ==========================================================
SELECT
    product_id,
    name,
    price,
    (SELECT CAST(AVG(price) AS DECIMAL(10,2)) FROM product) AS avg_catalog_price
FROM product
WHERE price > (SELECT AVG(price) FROM product)
ORDER BY price DESC;
GO

-- ==========================================================
-- Q07: Product Ratings Summary (Average Rating & Review Count)
-- Uses: LEFT JOIN, GROUP BY, HAVING
-- ==========================================================
SELECT
    p.product_id,
    p.name AS product_name,
    COUNT(r.review_id) AS review_count,
    CAST(AVG(CAST(r.rating AS DECIMAL(4,2))) AS DECIMAL(4,2)) AS avg_rating
FROM product p
INNER JOIN review r ON p.product_id = r.product_id
GROUP BY p.product_id, p.name
HAVING COUNT(r.review_id) >= 1
ORDER BY avg_rating DESC, review_count DESC;
GO

-- ==========================================================
-- Q08: Category Performance Breakdown
-- Uses: JOIN across category, product, product_variant, order_item
-- ==========================================================
SELECT
    cat.category_id,
    cat.name AS category_name,
    COUNT(DISTINCT p.product_id) AS products_in_category,
    COALESCE(SUM(oi.quantity), 0) AS units_sold,
    COALESCE(SUM(oi.subtotal), 0.00) AS total_item_sales
FROM category cat
LEFT JOIN product p          ON cat.category_id = p.category_id
LEFT JOIN product_variant pv ON p.product_id = pv.product_id
LEFT JOIN order_item oi      ON pv.variant_id = oi.variant_id
GROUP BY cat.category_id, cat.name
ORDER BY total_item_sales DESC;
GO

-- ==========================================================
-- Q09: Active Carts Value With Applied Coupons
-- Uses: JOINs and COALESCE
-- ==========================================================
SELECT
    ct.cart_id,
    CONCAT(c.first_name, N' ', c.last_name) AS customer_name,
    COALESCE(cp.code, N'NO_COUPON') AS applied_coupon,
    SUM(ci.quantity * p.price) AS cart_estimated_subtotal
FROM cart ct
INNER JOIN customer c        ON ct.customer_id = c.customer_id
INNER JOIN cart_item ci      ON ct.cart_id = ci.cart_id
INNER JOIN product_variant pv ON ci.variant_id = pv.variant_id
INNER JOIN product p         ON pv.product_id = p.product_id
LEFT JOIN coupon cp          ON ct.coupon_id = cp.coupon_id
GROUP BY ct.cart_id, c.first_name, c.last_name, cp.code
ORDER BY cart_estimated_subtotal DESC;
GO

-- ==========================================================
-- Q10: Payment Methods Usage & Paid Totals
-- Uses: GROUP BY and conditional filtering
-- ==========================================================
SELECT
    payment_method,
    payment_status,
    COUNT(payment_id) AS transactions_count,
    SUM(amount) AS total_amount
FROM payment
GROUP BY payment_method, payment_status
ORDER BY total_amount DESC;
GO

-- ==========================================================
-- Test the View
-- ==========================================================
SELECT TOP 10 *
FROM vw_order_details_summary
ORDER BY order_id;
GO
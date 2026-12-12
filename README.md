# Velocity Shoes E-commerce

Angular storefront backed by a local SQL Server database and Express API.

## Features

- Product catalog, variants, stock, and product photos loaded from SQL Server.
- Shopping cart with SQL-validated coupon codes.
- Checkout writes guest customer, shipping address, order, order items, and payment records in one database transaction. Inventory is decremented when an order is placed.
- `/customers` shows customer records and order counts.
- `/orders` shows recent orders, totals, payment methods, and payment/order statuses.
- Product images are included in `public/images/products/`.

## Requirements

- Node.js and npm.
- SQL Server with the `velocity_db` database.
- Microsoft ODBC Driver 17 for SQL Server when using Windows Authentication.

## Local setup

1. In SQL Server Management Studio, run `database/setup.sql` once, then run `database/data.sql` to load the sample data. `database/schema.sql` is the original reset script and drops the database; use `setup.sql` for a safe first setup.
2. Copy `.env.example` to `.env` and adjust the SQL Server settings if needed. The default configuration uses Windows Authentication with the local default SQL Server instance.
3. Run `npm install`.
4. Run `npm run dev` from the project folder. This starts the API and Angular app; open `http://localhost:4200/`.
5. Check `http://localhost:3000/api/health` to confirm the API can reach SQL Server.

The API listens on `127.0.0.1:3000`. Angular proxies `/api` requests to it. Do not commit `.env`; use `.env.example` as the configuration template.

## Orders and payments

Checkout stores card selections as pending payment records. No card number, expiry date, or CVV is collected, and no card payment is charged. Connect a payment gateway before accepting real online card payments. Cash-on-delivery payments also remain pending until collected. Refresh `/orders` to reload the latest database values.

## Build

```bash
npm run build
```

# Velocity Shoes E-commerce

Angular storefront backed by SQL Server and an Express API. The API serves the built Angular app in production.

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

Open `/login` to sign in. The local demo accounts shown on that page are:

- Admin: `admin` / `VelocityAdmin!26`
- User: `user` / `VelocityUser!26`

Admins can open `/customers` and `/orders`. Regular users do not see those links and cannot open the admin APIs. Their checkouts still create orders in SQL Server, which appear on the admin Orders page. Replace the demo credentials and session secret before any hosted deployment.

During local development, the API listens on `127.0.0.1:3000` and Angular proxies `/api` requests to it. Do not commit `.env`; use `.env.example` as the configuration template.

## Production deployment

The production server serves the Angular build and API from the same origin, so checkout writes orders, payments, and stock changes directly to the configured SQL Server database. For a hosted link that stays available when your computer is off, deploy the app and database to a cloud provider. Azure App Service with Azure SQL is a direct fit for this SQL Server project; both may have ongoing charges depending on the selected plans.

1. Create an Azure SQL database and migrate the current database into it (for example, export/import a BACPAC through SQL Server Management Studio). Do not run `database/schema.sql` against a database containing data; it is a reset script. `database/data.sql` contains the sample seed records.
2. Deploy this repository to an Azure App Service running Node.js. The app uses `npm run build` to build Angular and `npm start` to serve the web app and API.
3. Set App Service application settings for `NODE_ENV=production`, `DB_AUTH=sql`, `DB_SERVER=<server>.database.windows.net`, `DB_PORT=1433`, `DB_NAME=velocity_db`, `DB_USER`, `DB_PASSWORD`, `DB_ENCRYPT=true`, and `DB_TRUST_SERVER_CERTIFICATE=false`.
4. Set distinct `ADMIN_USERNAME` and `USER_USERNAME` values, unique passwords with at least 12 characters for both roles, and `ADMIN_SESSION_SECRET` with at least 32 random bytes as App Service secrets. The `/customers` and `/orders` pages and their API endpoints require an admin login in production. The login page is `/login`.
5. Restrict the Azure SQL firewall to the app's network where possible. The SQL credentials belong only in the App Service settings, never in this repository or in Angular code.

The provider's public URL serves the storefront; checkout continues writing to that hosted database. To make manual database edits show up, edit the hosted SQL database, then refresh the relevant page. Local SQL Server and the cloud database are separate after migration unless you deliberately configure synchronization.

## Orders and payments

Checkout stores card selections as pending payment records. No card number, expiry date, or CVV is collected, and no card payment is charged. Connect a payment gateway before accepting real online card payments. Cash-on-delivery payments also remain pending until collected. Refresh `/orders` to reload the latest database values.

## Build

```bash
npm run build
```

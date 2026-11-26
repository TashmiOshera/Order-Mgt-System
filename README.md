# Tashmi and Kavisha Accessories Management System

An accessories inventory and shop-order application built with Node.js, Express, MongoDB, Mongoose, React, Vite, and Tailwind CSS. The backend follows a model-controller-route structure.

## Features

- Add and edit stock items with an item code, item name, quantity, and unit price.
- Upload an optional JPEG, PNG, or WebP image (up to 5 MB) for each stock item; uploaded file contents are checked against the declared image type.
- Add shops and select a shop when recording an order.
- Add multiple items and quantities to an order.
- Enter a manual invoice number for each order; duplicate invoice numbers and duplicate items within an order are rejected. Older orders without an invoice number can be updated from order history.
- View order history grouped by shop; choose an order to open its detailed invoice with item quantities, unit prices, and totals.
- Track invoice payments as paid or unpaid from the invoice page; use the Payments page to review unpaid and paid invoices by shop and invoice number.
- Preview item codes, images, prices, and stock while building an order; item images are saved with order history.
- Check stock and deduct it when an order is saved. An order is rejected if stock is insufficient.
- View recent orders, total stock, and items with five or fewer units.
- View a dashboard chart showing lifetime sold quantity and current available stock for every inventory item.
- Download the dashboard sold-versus-available stock chart as a branded PDF with product images.
- Apply baseline backend hardening with security headers, API rate limiting, and bounded JSON request bodies.
- Download branded PDF reports for current inventory and order history, plus a detailed PDF invoice for each order.

## Run locally

1. Install Node.js and run MongoDB locally, or create a MongoDB Atlas database.
2. Copy `.env.example` to `.env` and set `MONGODB_URI` to your MongoDB connection string. Never commit `.env` or share its credentials.
3. Install dependencies from the project root:

   ```sh
   npm install
   ```

4. Start both frontend and backend in development mode:

   ```sh
   npm run dev
   ```

5. Open the Vite URL shown in the terminal (normally `http://127.0.0.1:5173`).

The development server proxies `/api` requests to Express on port 3000. Tailwind CSS is compiled locally as part of the Vite build. The API has no login/authentication; keep it on a trusted network until authentication and authorization are added.

To build the React frontend and run the production server:

```sh
npm run build
npm start
```

The Express server serves the production frontend from `frontend/dist`.

## Project structure

- `backend/server.js` — MongoDB connection and production server startup.
- `backend/src/models` — Mongoose models for products, shops, and orders.
- `backend/src/controllers` — request handling and inventory/order logic.
- `backend/src/routes` — Express API route definitions.
- `backend/src/middleware` — async controller wrapper and centralized error handling.
- `frontend/src/pages` — Overview, inventory, orders, payments, and shops JSX screens.
- `frontend/src/components` — shared JSX components.
- `frontend/src/App.jsx` — page navigation and shared application state.
- `frontend/index.html` — minimal Vite entry point; all screen content is rendered from JSX.

## Main API routes

- `GET /api/products` and `POST /api/products` — list and add inventory items.
- `PUT /api/products/:id` — update an inventory item.
- `GET /api/shops` and `POST /api/shops` — list and add shops.
- `GET /api/orders` and `POST /api/orders` — list and create orders.
- `GET /api/orders/sales-summary` — aggregate all recorded sold quantities by inventory item.
- `PATCH /api/orders/:id/payment-status` — mark an order paid or unpaid.
- `GET /api/health` — check the server and database connection.

# ÉLORA Jewellery — Mini Store Challenge

A minimal luxury jewellery storefront built with React + Vite, Node.js + Express, and PostgreSQL.

## Features
- Responsive home/catalog with search and category filtering
- Product details view
- Shopping cart with quantity controls and total
- Checkout form (name, phone, address) that saves orders to PostgreSQL
- Admin page to create, edit, and delete products (no login, as allowed in the challenge)
- Express REST API and PostgreSQL tables for categories, products, and orders

## Requirements
Install:
- Node.js (LTS): https://nodejs.org/
- PostgreSQL: https://www.postgresql.org/
- VS Code (recommended)

## 1. Create the database
Open pgAdmin or SQL Shell (psql), connect to your PostgreSQL server, and run:

```sql
CREATE DATABASE elora_store;
```

Then open a query tool connected to `elora_store` and run the contents of:
`backend/db/schema.sql`

## 2. Configure the backend
Open a terminal in the project folder:

```powershell
cd backend
npm install
```

Copy `.env.example` to `.env` and edit the PostgreSQL username/password:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=elora_store
DB_USER=postgres
DB_PASSWORD=YOUR_POSTGRES_PASSWORD
```

Start the API:

```powershell
npm run dev
```

You should see `ÉLORA API running on http://localhost:5000`.

Optional: add sample products by running the seed script in a second terminal:
```powershell
cd backend
npm run seed
```

## 3. Start the React website
Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal, usually:
`http://localhost:5173`

## Troubleshooting
- `password authentication failed`: check DB_USER and DB_PASSWORD in `backend/.env`.
- `database "elora_store" does not exist`: create it in PostgreSQL first.
- `relation does not exist`: run `backend/db/schema.sql` inside the `elora_store` database.
- API connection error in the browser: make sure the backend is running on port 5000.
- If images don't load, check internet connection; the product image URLs are external Unsplash images.

## Project structure
```text
elora-jewellery-store/
  backend/
    db/schema.sql
    src/db.js
    src/server.js
    src/routes/products.js
    src/routes/categories.js
    src/routes/orders.js
    scripts/seed.js
    .env.example
    package.json
  frontend/
    src/App.jsx
    src/main.jsx
    src/styles.css
    index.html
    package.json
    vite.config.js
```

## Challenge/demo notes
- React is the storefront and uses state for navigation/cart.
- Express provides product CRUD, category filtering, and order creation.
- PostgreSQL persists categories, products, and orders.
- Admin is intentionally not protected by login because the challenge says a hidden admin link is enough.
- No real payment processing is included.

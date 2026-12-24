# Book Corner — CSC336 Web Technologies Lab Final

## Student Information & Personal Numbers

- **Name:** Yar Muhammad Awaim
- **Registration Number:** FA24-BCS-113
- **N** (last two digits of roll number): `13`
- **P** = `(N mod 5) + 8` = `(13 mod 5) + 8` = **`11`** (number of seeded products)
- **S** = `(N mod 4) + 4` = `(13 mod 4) + 4` = **`5`** (products shown per page)
- **L** = `(N mod 6) + 2` = `(13 mod 6) + 2` = **`3`** (products with `0 < stock < 3` display a `"Low stock"` label)

## Overview

This Express, EJS, and MongoDB/Mongoose application extends the **Book Corner** bookstore storefront from Assignment 2 while preserving its original header, navigation, colour palette (`#fcfbf8`, `#eeeee2`, `#315c43`), Georgia/Arial typography, product cards, Tailwind utility styles, and footer across every public, admin, and error page.

## How to Run

### 1. Prerequisites
- Node.js (v18+ recommended) and npm
- MongoDB running locally (or a valid MongoDB connection URI)

### 2. Environment Variables
Copy `.env.example` to `.env` inside `final/` and set your values:

```bash
cd final
cp .env.example .env
```

Required environment variables in `final/.env`:
- `PORT` — HTTP server port (defaults to `3000` if omitted)
- `MONGO_URI` — MongoDB connection string (e.g. `mongodb://127.0.0.1:27017/book_corner_final`)
- `SESSION_SECRET` — Secret key used to sign `express-session` cookies
- `ADMIN_PASSWORD` — Password required to sign in at `/admin/login`

### 3. Install, Seed, and Start

```bash
cd final
npm install
npm run seed
npm start
```

Open `http://localhost:3000` in your browser. The seed script clears existing products and inserts exactly `11` books, so it is safe to run multiple times without creating duplicates.

## Routes

- `GET /` — Renders the paginated Book Corner home page with MongoDB search (`q`), category filter (`category`), sorting (`price_asc`, `price_desc`, `newest`), and pagination (`S = 5` per page).
- `GET /products/:id` — Loads a single book by ObjectId via `Product.findById` and renders its detail page, or a styled `404` `"Product not found"` page for invalid/missing IDs.
- `GET /admin/login` — Renders the styled admin login page (redirects to `/admin/products` if already logged in).
- `POST /admin/login` — Verifies the submitted password against `ADMIN_PASSWORD`; sets `req.session.isAdmin = true` with an `httpOnly` cookie and redirects to `/admin/products`, or re-renders with status `401` on failure.
- `POST /admin/logout` — Protected by `requireAdmin`; destroys the server-side session, clears the session cookie, and redirects to `/admin/login`.
- `GET /admin/products` — Protected by `requireAdmin`; displays all products in a management table with Edit, Delete, Add New Product, and Logout controls.
- `GET /admin/products/new` — Protected by `requireAdmin`; renders the form to create a new product.
- `POST /admin/products` — Protected by `requireAdmin`; creates a product with Mongoose validation (`422` with all errors and retained form inputs on failure; `"Product created"` flash + redirect on success).
- `GET /admin/products/:id/edit` — Protected by `requireAdmin`; loads an existing product into the edit form, or returns styled `404` for invalid/unknown IDs.
- `POST /admin/products/:id` — Protected by `requireAdmin`; updates a product using `Product.findByIdAndUpdate` with `runValidators: true` (`422` with errors and retained inputs on failure; `404` if unknown/invalid ID; flash + redirect on success).
- `POST /admin/products/:id/delete` — Protected by `requireAdmin`; deletes a product by ID (`404` if unknown/invalid ID; flash + redirect on success).
- `* (Catch-all middleware)` — Renders a styled `404` `"Page not found"` page for any unknown URL.
- `(err, req, res, next)` — Registered last; logs server errors to the console and renders a generic styled `500` page without leaking technical details.

## Files Added or Changed (inside `final/`)

- `final/.gitignore` — Ignores `node_modules/` and `.env`.
- `final/.env.example` — Template documenting required environment variables without secrets.
- `final/package.json` & `final/package-lock.json` — Node project metadata, `start` and `seed` scripts, and dependencies (`express`, `ejs`, `mongoose`, `dotenv`, `express-session`, `connect-flash`).
- `final/app.js` — Express server setup, MongoDB connection, session/flash middleware, static files, routers, catch-all 404, and 500 error handler.
- `final/seed.js` — Idempotent MongoDB seed script inserting exactly `P = 11` Book Corner titles.
- `final/models/Product.js` — Mongoose schema with validation (`name`, `price`, `category`, `image`, `description`, `stock`) and `timestamps`.
- `final/middleware/requireAdmin.js` — Authentication guard redirecting unauthenticated visitors to `/admin/login` with flash `"Please log in first"`.
- `final/routes/shop.js` — Storefront router implementing MongoDB search, filter, sort, pagination (`S = 5`), low-stock threshold (`L = 3`), and product detail view.
- `final/routes/admin.js` — Admin authentication and product CRUD router with `422` validation handling and `404` ID checks.
- `final/public/styles.css` — Moved Assignment 2 stylesheet extended with matching styles for search bar, pagination, stock badges, error panels, and admin views.
- `final/public/tailwind.css` — Copied compiled Tailwind utility stylesheet served via `express.static`.
- `final/public/images/*` — Moved Assignment 2 book cover images plus three additional classic covers (`jane-eyre.svg`, `hound-baskervilles.svg`, `around-world.svg`) for the 11 seeded books.
- `final/views/partials/header.ejs` — Shared Book Corner header and navigation partial.
- `final/views/partials/footer.ejs` — Shared Book Corner footer partial.
- `final/views/index.ejs` — Dynamic home page converted from `index.html` with search/filter/sort form, product loop, stock badges, empty states, and pagination.
- `final/views/product.ejs` — Dynamic product detail page converted from `product.html`.
- `final/views/404.ejs` — Styled Book Corner 404 error page.
- `final/views/500.ejs` — Styled generic Book Corner 500 error page.
- `final/views/admin/login.ejs` — Styled Book Corner admin login form.
- `final/views/admin/products.ejs` — Styled Book Corner admin catalogue table with Edit, Delete, Add New Product, and Logout controls.
- `final/views/admin/product-form.ejs` — Shared styled form for creating and editing products with Mongoose validation error reporting.
- `final/README.md` — Project documentation with personal numbers, setup instructions, routes, changed files, and AI tool disclosure.
- `final/FA24-BCS-113-final.pdf` — Final submission PDF containing student details, screenshots of every task and MongoDB collection, and task-by-task source code as selectable text.

## AI Tools Used

- **Google Antigravity (Gemini)** — Used to plan tasks, scaffold and verify Express/EJS/Mongoose code, check edge cases, capture browser screenshots, and assemble the final report.

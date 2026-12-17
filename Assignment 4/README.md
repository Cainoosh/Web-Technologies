# Assignment 4 — A Real Backend: API, Database, and Login (Initial Setup)

**Submitted By:** Cainoosh Khan (`FA24-BCS-029`)  
**Course:** Web Technologies (CSC336)  
**Reference Site:** Same reference site as Assignment 2 — **Oils & Butters** (`https://www.theoilsandbutters.com/`)

## Current Progress (Step 1 — Express EJS Partials & MongoDB Product Schema)

### Completed So Far
1. **Express Server & EJS Layout Partials (`server/server.js`, `server/routes/pageRoutes.js`, `views/partials/`, `views/*.ejs`):**
   - Migrated the static Assignment 3 HTML pages (`home`, `product`, `cart`, `checkout`) to EJS templates rendered by Express.
   - Extracted duplicated `<head>`, navbar, mobile sidebar, footer, and mobile bottom bar markup into `views/partials/head.ejs`, `views/partials/header.ejs`, and `views/partials/footer.ejs`.
2. **MongoDB Connection & Product Schema (`server/config/db.js`, `server/models/Product.js`, `server/seed.js`):**
   - Connected the Express server to MongoDB (`mongodb://127.0.0.1:27017/oils_and_butters`).
   - Created the `Product` Mongoose schema and `seed.js` script to populate the 8 catalog items into the `products` collection.

### Next Steps (Remaining)
- [ ] Add custom request logger middleware (`server/middleware/logger.js`).
- [ ] Implement `GET /api/products` and `GET /api/products/:id` REST endpoints (`server/routes/productRoutes.js`) and switch `public/script.js` from `products.json` to `fetch('/api/products')`.
- [ ] Add `User` and `Order` Mongoose models, password hashing (`bcryptjs`), JWT auth middleware, `/api/auth/register` & `/api/auth/login`, and protected `POST /api/orders`.
- [ ] Create `views/login.ejs` and `views/register.ejs`.

## How to Run Current Build
1. Copy your `images/` folder from Assignment 2/3 into `assignment-4/public/images/`.
2. Start **MongoDB** locally (`mongodb://127.0.0.1:27017` — inspectable in MongoDB Compass).
3. Install dependencies, seed the database, and start the server:
   ```bash
   cd server
   npm install
   npm run seed
   npm start
   ```
4. Open `http://localhost:5000` in your browser.

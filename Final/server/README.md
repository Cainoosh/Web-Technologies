# Backend Server — The Oils & Butters (Step 1: EJS & MongoDB Setup)

## Stack & Database Expected
- **Runtime & Framework:** Node.js + Express (`server.js`) with EJS view engine (`../views`)
- **Database:** MongoDB (`mongodb://127.0.0.1:27017/oils_and_butters`, configured in `server/.env`)

## How to Run
1. Make sure **MongoDB** is running locally on port `27017` (you can inspect the `oils_and_butters` database and `products` collection in **MongoDB Compass**).
2. Open a terminal inside `assignment-4/server/` and install dependencies:
   ```bash
   npm install
   ```
3. Seed the 8 products into MongoDB:
   ```bash
   npm run seed
   ```
4. Start the Express server:
   ```bash
   npm start
   ```
5. Open `http://localhost:5000` in your browser.

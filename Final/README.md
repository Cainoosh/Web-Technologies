# Assignment 4
Same reference site as Assignment 2

## Architecture Overview
- Backend (server/): Node.js, Express, MongoDB (Mongoose), "bcryptjs" password hashing, and JWT authentication.
- Frontend (views/, public/): EJS templates with shared layout partials and `public/script.js` consuming the REST API via fetch().
- Database (oils_and_butters): Stores products, users, and orders collections in MongoDB.

# Backend Server — Setup & Run Instructions

## Database Expected
- MongoDB running locally on "mongodb://127.0.0.1:27017/oils_and_butters"

## How to Run
1. Start the MongoDB service (`MongoDB Server` in Windows Services or `mongod`).
2. Open a terminal in `assignment-4/server/` and install dependencies:
   ```bash
   npm install
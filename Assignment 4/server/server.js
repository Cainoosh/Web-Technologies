require("dotenv").config();
const path = require("path");
const express = require("express");
const connectDB = require("./config/db");
const pageRoutes = require("./routes/pageRoutes");
const Product = require("./models/Product");
const { initialProducts } = require("./seed");

const app = express();
const PORT = process.env.PORT || 5000;

// View Engine Setup (EJS)
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "..", "views"));

// Body Parser Middleware
app.use(express.json());

// Page Routes (rendered with shared EJS partials) & Static Assets
app.use("/", pageRoutes);
app.use(express.static(path.join(__dirname, "..", "public")));

async function startServer() {
  await connectDB();

  // Seed products collection if empty
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany(initialProducts);
    console.log("Database was empty — seeded 7 default products.");
  }

  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();

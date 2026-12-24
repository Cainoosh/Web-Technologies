require("dotenv").config();
const path = require("path");
const express = require("express");
const connectDB = require("./config/db");
const requestLogger = require("./middleware/logger");
const apiRoutes = require("./routes/apiRoutes");
const pageRoutes = require("./routes/pageRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

// View Engine Setup (EJS)
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Core & Custom Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(requestLogger);

// Static Frontend Assets
app.use(express.static(path.join(__dirname, "public")));

// REST API Routes & EJS Page Routes
app.use("/api", apiRoutes);
app.use("/", pageRoutes);

// Catch-all 404 handler
app.use((req, res) => {
  res.status(404).render("404", { message: "Page not found" });
});

// Generic 500 error-handling middleware (registered last)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render("500");
});

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
});
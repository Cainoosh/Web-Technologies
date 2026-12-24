const express = require("express");
const Product = require("../models/Product");
const requireAdmin = require("../middleware/requireAdmin");

const router = express.Router();

// GET /admin/login
router.get("/login", (req, res) => {
  if (req.session && req.session.isAdmin) {
    return res.redirect("/admin/products");
  }

  const loggedOutMsg =
    req.query.loggedOut === "1" ? "You have been logged out." : null;

  res.render("admin/login", {
    errorMessage: null,
    infoMessage: loggedOutMsg,
  });
});

// POST /admin/login
router.post("/login", (req, res) => {
  const { password } = req.body;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminPassword || !password || password !== adminPassword) {
    return res.status(401).render("admin/login", {
      errorMessage: "Invalid admin password. Please try again.",
      infoMessage: null,
    });
  }

  req.session.isAdmin = true;
  req.flash("success", "Logged in as Admin.");
  return res.redirect("/admin/products");
});

router.use(requireAdmin);

// GET /admin
router.get("/", (req, res) => {
  res.redirect("/admin/products");
});

// GET /admin/products
router.get("/products", async (req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.render("admin/products", {
      products,
    });
  } catch (error) {
    next(error);
  }
});

router.post("/logout", (req, res, next) => {
  req.session.destroy((err) => {
    if (err) {
      return next(err);
    }
    res.clearCookie("connect.sid");
    return res.redirect("/admin/login?loggedOut=1");
  });
});

module.exports = router;
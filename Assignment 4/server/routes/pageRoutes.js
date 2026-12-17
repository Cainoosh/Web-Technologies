const express = require("express");
const Product = require("../models/Product");
const router = express.Router();

router.get("/api/products", async (req, res) => {
  try {
    const products = await Product.find({});
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

router.get(["/", "/home", "/home.html"], (req, res) => {
  res.render("home");
});

router.get(["/product", "/product.html"], (req, res) => {
  res.render("product");
});

router.get(["/cart", "/cart.html"], (req, res) => {
  res.render("cart");
});

router.get(["/checkout", "/checkout.html"], (req, res) => {
  res.render("checkout");
});

module.exports = router;

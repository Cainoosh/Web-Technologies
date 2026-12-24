const express = require("express");

const router = express.Router();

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

router.get(["/login", "/login.html"], (req, res) => {
  res.render("login");
});

router.get(["/register", "/register.html"], (req, res) => {
  res.render("register");
});

module.exports = router;
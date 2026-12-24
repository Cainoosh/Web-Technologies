const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");

const router = express.Router();

// GET / — Home page with all products from MongoDB (Task 3)
router.get(["/", "/home", "/home.html"], async (req, res, next) => {
  try {
    const products = await Product.find();
    res.render("home", {
      products,
    });
  } catch (error) {
    next(error);
  }
});

// GET /products/:id — Single product page with 404 handling (Task 3)
router.get("/products/:id", async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).render("404", {
        message: "Product not found",
      });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).render("404", {
        message: "Product not found",
      });
    }

    res.render("product", {
      product,
    });
  } catch (error) {
    next(error);
  }
});

// Keep Assignment 4 Cart, Checkout, Login, and Register pages working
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
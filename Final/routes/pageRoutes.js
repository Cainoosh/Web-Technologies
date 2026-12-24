const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const products = await Product.find();
    res.render("home", {
      products,
    });
  } catch (error) {
    next(error);
  }
});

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

module.exports = router;
const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");

const router = express.Router();

const PRODUCTS_PER_PAGE = 5; // S = (29 mod 4) + 4 = 5
const LOW_STOCK_LIMIT = 7;   // L = (29 mod 6) + 2 = 7

// Escape special regex characters so inputs like "(" do not crash MongoDB $regex
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// GET / — Home page with MongoDB search, category filter, sort, and pagination (Task 4)
router.get(["/", "/home", "/home.html"], async (req, res, next) => {
  try {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const category =
      typeof req.query.category === "string" ? req.query.category.trim() : "";
    const allowedSorts = ["newest", "price_asc", "price_desc"];
    const sort = allowedSorts.includes(req.query.sort)
      ? req.query.sort
      : "newest";

    // Build MongoDB filter query
    const filter = {};
    if (q) {
      filter.name = { $regex: escapeRegex(q), $options: "i" };
    }
    if (category) {
      filter.category = category;
    }

    // Build MongoDB sort object
    let sortOption = { createdAt: -1, _id: -1 }; // newest (default)
    if (sort === "price_asc") {
      sortOption = { price: 1, _id: 1 };
    } else if (sort === "price_desc") {
      sortOption = { price: -1, _id: -1 };
    }

    // Query distinct categories and total matching count in MongoDB
    const [categories, totalProducts] = await Promise.all([
      Product.distinct("category"),
      Product.countDocuments(filter),
    ]);
    categories.sort();

    // Validate page number (fall back to valid page if 0, negative, NaN, or > totalPages)
    const totalPages = Math.max(1, Math.ceil(totalProducts / PRODUCTS_PER_PAGE));
    let currentPage = parseInt(req.query.page, 10);
    if (Number.isNaN(currentPage) || currentPage < 1) {
      currentPage = 1;
    } else if (currentPage > totalPages) {
      currentPage = totalPages;
    }

    const skip = (currentPage - 1) * PRODUCTS_PER_PAGE;

    // Fetch paginated products directly via Mongoose
    const products = await Product.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(PRODUCTS_PER_PAGE);

    res.render("home", {
      products,
      categories,
      q,
      category,
      sort,
      currentPage,
      totalPages,
      totalProducts,
      lowStockLimit: LOW_STOCK_LIMIT,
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
      lowStockLimit: LOW_STOCK_LIMIT,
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
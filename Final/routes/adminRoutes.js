const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const requireAdmin = require("../middleware/requireAdmin");

const router = express.Router();

// Helper to gather valid category options from schema enum and existing DB records
async function getCategoryOptions() {
  const schemaEnum = Product.schema.path("category")?.enumValues || [];
  const dbCategories = await Product.distinct("category");
  return Array.from(new Set([...schemaEnum, ...dbCategories])).sort();
}

// Helper to extract all Mongoose validation error messages as an array
function extractValidationErrors(error) {
  if (error && error.errors) {
    return Object.values(error.errors).map((err) => err.message);
  }
  return [error.message || "Validation failed. Please check your inputs."];
}

// GET /admin/login — Show admin login form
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

// POST /admin/login — Compare password with ADMIN_PASSWORD from .env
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

// Protect every /admin route below this line
router.use(requireAdmin);

// GET /admin — Redirect to /admin/products
router.get("/", (req, res) => {
  res.redirect("/admin/products");
});

// GET /admin/products — List all products in admin table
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

// GET /admin/products/new — Show form to create a new product
router.get("/products/new", async (req, res, next) => {
  try {
    const categories = await getCategoryOptions();
    res.render("admin/product-form", {
      isEdit: false,
      productId: null,
      categories,
      errors: [],
      formData: {
        name: "",
        price: "",
        category: "",
        stock: 10,
        image: "",
        description: "",
      },
    });
  } catch (error) {
    next(error);
  }
});

// POST /admin/products — Create a new product (422 with errors & sticky inputs on failure)
router.post("/products", async (req, res, next) => {
  try {
    const productData = {
      name: req.body.name,
      price: req.body.price,
      category: req.body.category,
      image: req.body.image ? req.body.image.trim() : "",
      description: req.body.description ? req.body.description.trim() : "",
      stock: req.body.stock === "" ? undefined : req.body.stock,
    };

    await Product.create(productData);

    req.flash("success", "Product created");
    return res.redirect("/admin/products");
  } catch (error) {
    if (error.name === "ValidationError") {
      const categories = await getCategoryOptions();
      return res.status(422).render("admin/product-form", {
        isEdit: false,
        productId: null,
        categories,
        errors: extractValidationErrors(error),
        formData: req.body,
      });
    }
    next(error);
  }
});

// GET /admin/products/:id/edit — Show form pre-filled with existing product
router.get("/products/:id/edit", async (req, res, next) => {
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

    const categories = await getCategoryOptions();
    res.render("admin/product-form", {
      isEdit: true,
      productId: product._id,
      categories,
      errors: [],
      formData: product,
    });
  } catch (error) {
    next(error);
  }
});

// POST /admin/products/:id — Update product with findByIdAndUpdate & runValidators: true
router.post("/products/:id", async (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).render("404", {
      message: "Product not found",
    });
  }

  try {
    const updateData = {
      name: req.body.name,
      price: req.body.price,
      category: req.body.category,
      image: req.body.image ? req.body.image.trim() : "",
      description: req.body.description ? req.body.description.trim() : "",
      stock: req.body.stock,
    };

    const updatedProduct = await Product.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedProduct) {
      return res.status(404).render("404", {
        message: "Product not found",
      });
    }

    req.flash("success", "Product updated");
    return res.redirect("/admin/products");
  } catch (error) {
    if (error.name === "ValidationError") {
      const categories = await getCategoryOptions();
      return res.status(422).render("admin/product-form", {
        isEdit: true,
        productId: id,
        categories,
        errors: extractValidationErrors(error),
        formData: req.body,
      });
    }
    next(error);
  }
});

// POST /admin/products/:id/delete — Delete product by ID
router.post("/products/:id/delete", async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).render("404", {
        message: "Product not found",
      });
    }

    const deletedProduct = await Product.findByIdAndDelete(id);
    if (!deletedProduct) {
      return res.status(404).render("404", {
        message: "Product not found",
      });
    }

    req.flash("success", "Product deleted");
    return res.redirect("/admin/products");
  } catch (error) {
    next(error);
  }
});

// POST /admin/logout — Destroy session on the server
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
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Product = require("../models/Product");
const User = require("../models/User");
const Order = require("../models/Order");
const authModule = require("../middleware/auth");
const requireAuth =
  typeof authModule === "function"
    ? authModule
    : authModule.requireAuth ||
      authModule.protect ||
      Object.values(authModule).find((fn) => typeof fn === "function");
  
const router = express.Router();

function signToken(user) {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      name: user.name,
    },
    process.env.JWT_SECRET || "oils_and_butters_jwt_secret",
    { expiresIn: "7d" }
  );
}

// GET /api/products — Return all products
router.get("/products", async (req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    next(error);
  }
});

// GET /api/products/:id — Return single product by MongoDB _id or slug id
router.get("/products/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    let product = null;

    if (mongoose.Types.ObjectId.isValid(id)) {
      product = await Product.findById(id);
    }
    if (!product) {
      product = await Product.findOne({ id });
    }

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(product);
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/register — Register a new customer account
router.post("/auth/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email, and password are required." });
    }

    const normalizedEmail = email.toLowerCase().trim();
    if (normalizedEmail === "admin@gmail.com") {
      return res
        .status(400)
        .json({ message: "This email address is reserved." });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res
        .status(409)
        .json({ message: "An account with this email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    const token = signToken(user);
    return res.status(201).json({
      message: "Account created successfully!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const firstMsg = Object.values(error.errors)[0]?.message || "Invalid input.";
      return res.status(400).json({ message: firstMsg });
    }
    next(error);
  }
});

// POST /api/auth/login — Admin session login (admin@gmail.com) OR Customer JWT login
router.post("/auth/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required." });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Admin login via unified /login.html page
    if (
      normalizedEmail === "admin@gmail.com" &&
      process.env.ADMIN_PASSWORD &&
      password === process.env.ADMIN_PASSWORD
    ) {
      req.session.isAdmin = true;
      return res.status(200).json({
        message: "Admin login successful!",
        redirect: "/admin/products",
      });
    }

    // Standard customer login
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const isMatch =
      typeof user.comparePassword === "function"
        ? await user.comparePassword(password)
        : await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = signToken(user);
    return res.status(200).json({
      message: "Login successful!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/orders — Protected order creation
router.post("/orders", requireAuth, async (req, res, next) => {
  try {
    const { customerName, email, phone, address, items, totalAmount } = req.body;

    if (!customerName || !email || !phone || !address) {
      return res
        .status(400)
        .json({ message: "All customer shipping fields are required." });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Cart items cannot be empty." });
    }

    const order = await Order.create({
      user: req.user?.id || req.user?._id,
      customerName: customerName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      items,
      totalAmount: Number(totalAmount) || 0,
    });

    return res.status(201).json({
      message: "Order placed successfully!",
      order,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const firstMsg = Object.values(error.errors)[0]?.message || "Invalid order data.";
      return res.status(400).json({ message: firstMsg });
    }
    next(error);
  }
});

module.exports = router;
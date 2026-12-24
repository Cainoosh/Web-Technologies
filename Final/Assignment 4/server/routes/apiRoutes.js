const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Product = require("../models/Product");
const User = require("../models/User");
const Order = require("../models/Order");
const { protect } = require("../middleware/auth");

const router = express.Router();

const nameRegex = /^[a-zA-Z\s'-]{3,50}$/;
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&^_-]{6,64}$/;

// GET /api/products — List all products from MongoDB
router.get("/products", async (req, res) => {
  try {
    const products = await Product.find({});
    return res.status(200).json(products);
  } catch (error) {
    console.error("GET /api/products error:", error.message);
    return res.status(500).json({ message: "Failed to fetch products from database." });
  }
});

// GET /api/products/:id — Retrieve a single product by slug id or MongoDB _id
router.get("/products/:id", async (req, res) => {
  try {
    const paramId = req.params.id;
    let product = await Product.findOne({ id: paramId });

    if (!product && mongoose.Types.ObjectId.isValid(paramId)) {
      product = await Product.findById(paramId);
    }

    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    return res.status(200).json(product);
  } catch (error) {
    console.error("GET /api/products/:id error:", error.message);
    return res.status(500).json({ message: "Failed to fetch product details." });
  }
});

// POST /api/auth/register — Register a new user with salted bcrypt password hash + JWT
router.post("/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Full name, email address, and password are required.",
      });
    }

    if (!nameRegex.test(name.trim())) {
      return res.status(400).json({
        message: "Full name must be 3–50 characters (letters, spaces, hyphens, or apostrophes).",
      });
    }

    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        message: "Please enter a valid email address.",
      });
    }

    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        message: "Password must be at least 6 characters and contain at least one letter and one number.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        message: "An account with this email address already exists.",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    const token = jwt.sign(
      { id: user._id, name: user.name, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    return res.status(201).json({
      message: "Account registered successfully.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("POST /api/auth/register error:", error.message);
    return res.status(500).json({ message: "Server error during registration." });
  }
});

// POST /api/auth/login — Verify credentials and return JWT
router.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email address and password are required.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({
        message: "Invalid email address or password.",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email address or password.",
      });
    }

    const token = jwt.sign(
      { id: user._id, name: user.name, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    return res.status(200).json({
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("POST /api/auth/login error:", error.message);
    return res.status(500).json({ message: "Server error during login." });
  }
});

// POST /api/orders — Protected route: create an order linked to the logged-in user
router.post("/orders", protect, async (req, res) => {
  try {
    const { customerName, email, phone, address, items, totalAmount } = req.body;

    if (!customerName || !email || !phone || !address) {
      return res.status(400).json({
        message: "Customer name, email, phone, and shipping address are required.",
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: "Cannot place an order with an empty cart.",
      });
    }

    const formattedItems = items.map((item) => ({
      productId: item.id || item.productId,
      name: item.name,
      option: item.option || "Standard",
      price: Number(item.price),
      quantity: Number(item.quantity),
    }));

    const computedTotal =
      typeof totalAmount === "number" && totalAmount > 0
        ? totalAmount
        : formattedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const order = await Order.create({
      user: req.user.id,
      customerName: customerName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      items: formattedItems,
      totalAmount: computedTotal,
    });

    return res.status(201).json({
      message: "Order placed successfully.",
      order,
    });
  } catch (error) {
    console.error("POST /api/orders error:", error.message);
    return res.status(500).json({ message: "Server error placing order." });
  }
});

// GET /api/orders/my — Protected route: fetch orders for the logged-in user
router.get("/orders/my", protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
    return res.status(200).json(orders);
  } catch (error) {
    console.error("GET /api/orders/my error:", error.message);
    return res.status(500).json({ message: "Failed to fetch user orders." });
  }
});

module.exports = router;
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      trim: true,
    },
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    brand: {
      type: String,
      default: "OILS AND BUTTERS",
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    priceDisplay: {
      type: String,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: {
        values: ["Face Care", "Body Care", "Serums & Oils", "Balms & Tints"],
        message: "Category must be Face Care, Body Care, Serums & Oils, or Balms & Tints",
      },
    },
    image: {
      type: String,
      default: "/images/rosehip-face-butter.png",
    },
    description: {
      type: String,
      default: "",
    },
    stock: {
      type: Number,
      min: [0, "Stock cannot be negative"],
      default: 10,
    },
    options: {
      type: [String],
      default: ["Standard"],
    },
    ingredients: {
      type: String,
      default: "",
    },
    howToUse: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
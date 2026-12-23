const path = require("path");
const express = require("express");

const app = express();
const PORT = 3000;

const products = [
  {
    id: 1,
    name: "Rose Hip Face Butter",
    category: "Face Care",
    price: 1500,
    inStock: true,
  },
  {
    id: 2,
    name: "Magnesium Spray",
    category: "Body & Wellness",
    price: 1600,
    inStock: true,
  },
  {
    id: 3,
    name: "Cinnamon Body Butter",
    category: "Body Care",
    price: 1599,
    inStock: true,
  },
  {
    id: 4,
    name: "Eucalyptus & Lemon Candle",
    category: "Aromatherapy",
    price: 1900,
    inStock: true,
  },
  {
    id: 5,
    name: "Tinted Lip Balm (Ruby)",
    category: "Lip Care",
    price: 500,
    inStock: true,
  },
  {
    id: 6,
    name: "Gentleman's Serum",
    category: "Men's Grooming",
    price: 800,
    inStock: true,
  },
];

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  next();
});

app.use(express.static(path.join(__dirname)));

app.get("/api/products", (req, res) => {
  res.status(200).json(products);
});

app.listen(PORT, () => {
  console.log(`Lab 4 server running at http://localhost:${PORT}`);
  console.log(`JSON endpoint available at http://localhost:${PORT}/api/products`);
});

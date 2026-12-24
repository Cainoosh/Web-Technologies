require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./models/Product");

const initialProducts = [
  {
    id: "rosehip-face-butter",
    name: "Rose Hip Face Butter",
    price: 1500,
    category: "Face Care",
    image: "/images/rosehip-face-butter.png",
    description:
      "A soft, whipped face butter made for everyday use—light on the skin but heavy on results.",
    stock: 14,
  },
  {
    id: "magnesium-spray",
    name: "Magnesium Spray",
    price: 1600,
    category: "Body Care",
    image: "/images/magnesium-spray.png",
    description:
      "Pure topical magnesium oil spray designed to relax tired muscles and promote restful sleep.",
    stock: 10,
  },
  {
    id: "cinnamon-body-butter",
    name: "Cinnamon Body Butter",
    price: 1599,
    category: "Body Care",
    image: "/images/cinnamon-body-butter.png",
    description:
      "Rich, velvety body butter infused with warm cinnamon bark essential oil to deeply nourish dry skin.",
    stock: 4, // Below L=7 -> shows "Low stock" in Task 4
  },
  {
    id: "eucalyptus-lemon-candle",
    name: "Eucalyptus & Lemon Candle",
    price: 1900,
    category: "Body Care",
    image: "/images/eucalyptus-candle.png",
    description:
      "Hand-poured soy wax aromatherapy candle blended with crisp eucalyptus and zesty lemon essential oils.",
    stock: 8,
  },
  {
    id: "tinted-lip-balm",
    name: "Tinted Lip Balm (Ruby)",
    price: 500,
    category: "Balms & Tints",
    image: "/images/mini-lip-tint.png",
    description:
      "A buildable botanical lip and cheek tint crafted with nourishing plant waxes and mineral pigments.",
    stock: 12,
  },
  {
    id: "gentlemans-serum",
    name: "Gentleman's Serum",
    price: 800,
    category: "Serums & Oils",
    image: "/images/mini-gentleman-serum.png",
    description:
      "Lightweight conditioning oil formulated to soften facial hair and soothe post-shave irritation.",
    stock: 3, // Below L=7 -> shows "Low stock"
  },
  {
    id: "sun-balm-maverick",
    name: "Sun Balm Maverick",
    price: 500,
    category: "Balms & Tints",
    image: "/images/mini-sun-balm.png",
    description:
      "Reef-safe mineral sun barrier balm offering broad-spectrum protection with zero white cast.",
    stock: 0, // Stock 0 -> shows "Out of stock"
  },
  {
    id: "unscented-shea-butter",
    name: "Unscented Raw Shea Butter",
    price: 1350,
    category: "Body Care",
    image: "/images/unscented-banner-square.png",
    description:
      "100% pure unrefined whipped shea butter formulated for sensitive and fragrance-free skin routines.",
    stock: 15,
  },
  {
    id: "jojoba-glow-serum",
    name: "Golden Jojoba Face Serum",
    price: 1750,
    category: "Serums & Oils",
    image: "/images/cat-serum.png",
    description:
      "Cold-pressed organic jojoba and rosehip facial oil that balances sebum and restores natural radiance.",
    stock: 9,
  },
  {
    id: "botanical-deodorant-balm",
    name: "Botanical Deodorant Balm",
    price: 950,
    category: "Body Care",
    image: "/images/cat-deodorant.png",
    description:
      "Aluminum-free natural deodorant paste crafted with arrowroot powder, coconut oil, and tea tree.",
    stock: 11,
  },
  {
    id: "calming-chamomile-balm",
    name: "Calming Chamomile Skin Balm",
    price: 1100,
    category: "Balms & Tints",
    image: "/images/cat-balm.png",
    description:
      "Soothing multi-purpose rescue balm for dry cuticles, elbows, and irritated skin patches.",
    stock: 5, // Below L=7 -> shows "Low stock"
  },
  {
    id: "daily-mineral-sun-shield",
    name: "Daily Mineral Sun Shield",
    price: 1450,
    category: "Face Care",
    image: "/images/cat-sun-protection.png",
    description:
      "Nourishing non-nano zinc oxide daily facial moisturizer enriched with raspberry seed oil.",
    stock: 10,
  },
];

async function seedProducts() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Product.deleteMany({});
    await Product.insertMany(initialProducts);
    console.log(`Seeded ${initialProducts.length} products into MongoDB.`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  seedProducts();
}

module.exports = { initialProducts };
require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./models/Product");

const initialProducts = [
  {
    id: "rosehip-face-butter",
    name: "Rose Hip Face Butter",
    brand: "OILS AND BUTTERS",
    price: 1500,
    priceDisplay: "Rs.1,500.00",
    image: "images/rosehip-face-butter.png",
    description:
      "A soft, whipped face butter made for everyday use—light on the skin but heavy on results. It melts in easily, keeping your skin hydrated, smooth, and comfortable throughout the day.",
    options: ["Scented", "Unscented"],
    ingredients: "Shea Butter, Jojoba Oil, Rose Hip Oil.",
    howToUse:
      "Apply a small amount to your face after cleansing. Massage gently and give it a few minutes to absorb into your skin. Use morning and night for best results.",
  },
  {
    id: "magnesium-spray",
    name: "Magnesium Spray",
    brand: "OILS AND BUTTERS",
    price: 1600,
    priceDisplay: "Rs.1,600.00",
    image: "images/magnesium-spray.png",
    description:
      "Pure topical magnesium oil spray designed to relax tired muscles, ease tension, and promote restful sleep without greasy residue.",
    options: ["100ml Bottle", "200ml Bottle"],
    ingredients: "Pure Magnesium Chloride Brine, Distilled Water.",
    howToUse:
      "Spray 3–5 pumps onto arms, legs, or sore muscles before bedtime and massage gently until absorbed.",
  },
  {
    id: "cinnamon-body-butter",
    name: "Cinnamon Body Butter",
    brand: "OILS AND BUTTERS",
    price: 1599,
    priceDisplay: "From Rs.1,599.00",
    image: "images/cinnamon-body-butter.png",
    description:
      "Rich, velvety body butter infused with warm cinnamon bark essential oil to deeply nourish dry skin and leave a cozy, natural aroma.",
    options: ["100g Jar", "200g Jar"],
    ingredients: "Raw Shea Butter, Cocoa Butter, Sweet Almond Oil, Cinnamon Bark Oil.",
    howToUse:
      "Warm a small scoop between your palms and massage onto damp skin after showering.",
  },
  {
    id: "eucalyptus-lemon-candle",
    name: "Eucalyptus & Lemon Candle",
    brand: "OILS AND BUTTERS",
    price: 1900,
    priceDisplay: "Rs.1,900.00",
    image: "images/eucalyptus-candle.png",
    description:
      "Hand-poured soy wax aromatherapy candle blended with crisp eucalyptus and zesty lemon essential oils for a clean, uplifting space.",
    options: ["Single Wick", "Double Wick"],
    ingredients: "100% Natural Soy Wax, Cotton Wick, Eucalyptus & Lemon Essential Oils.",
    howToUse:
      "Trim wick to 5mm before each burn. Allow wax to melt evenly across the surface on the first light.",
  },
  {
    id: "tinted-lip-balm",
    name: "Tinted Lip Balm (Ruby)",
    brand: "OILS AND BUTTERS",
    price: 500,
    priceDisplay: "Rs.500.00",
    image: "images/mini-lip-tint.png",
    description:
      "A buildable, botanical lip and cheek tint crafted with nourishing plant waxes and natural mineral pigments in a plastic-free push tube.",
    options: ["Ruby", "Rosewood"],
    ingredients: "Candelilla Wax, Coconut Oil, Shea Butter, Castor Oil, Iron Oxides.",
    howToUse:
      "Glide directly onto lips or dab lightly onto cheeks and blend with fingertips.",
  },
  {
    id: "gentlemans-serum",
    name: "Gentleman's Serum",
    brand: "OILS AND BUTTERS",
    price: 800,
    priceDisplay: "Rs.800.00",
    image: "images/mini-gentleman-serum.png",
    description:
      "Lightweight conditioning oil formulated to soften facial hair, soothe post-shave irritation, and hydrate underlying skin.",
    options: ["Cedarwood", "Unscented"],
    ingredients: "Argan Oil, Jojoba Oil, Vitamin E, Cedarwood Essential Oil.",
    howToUse:
      "Rub 3–4 drops between palms and work evenly through beard and skin.",
  },
  {
    id: "sun-balm-maverick",
    name: "Sun Balm Maverick",
    brand: "OILS AND BUTTERS",
    price: 500,
    priceDisplay: "Rs.500.00",
    image: "images/mini-sun-balm.png",
    description:
      "Reef-safe mineral sun barrier balm offering broad-spectrum protection with zero white cast and water-resistant botanical waxes.",
    options: ["SPF 30 Stick", "SPF 50 Tin"],
    ingredients: "Non-Nano Zinc Oxide, Beeswax, Coconut Oil, Red Raspberry Seed Oil.",
    howToUse:
      "Apply generously 15 minutes before sun exposure and reapply every 2 hours.",
  }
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

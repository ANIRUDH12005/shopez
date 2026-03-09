require("dotenv").config();

const connectDB = require("../config/db");
const Product = require("../models/Product");

const CATEGORIES = [
  "Electronics",
  "Fashion",
  "Accessories",
  "Gaming",
  "Watches",
  "Bags",
  "Home & Living",
  "Sports",
  "Beauty"
];

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randFloat(min, max, digits = 2) {
  const v = Math.random() * (max - min) + min;
  const p = 10 ** digits;
  return Math.round(v * p) / p;
}

function makeTitle(category, i) {
  const adjectives = [
    "Premium",
    "Essential",
    "Classic",
    "Pro",
    "Ultra",
    "Compact",
    "Smart",
    "Comfort",
    "Eco",
    "Studio"
  ];
  const nounsByCat = {
    Electronics: ["Headset", "Keyboard", "Mouse", "Speaker", "Power Bank", "Monitor"],
    Fashion: ["Hoodie", "Sneakers", "Jacket", "Jeans", "T-Shirt", "Dress"],
    Accessories: ["Wallet", "Belt", "Sunglasses", "Cap", "Backpack Strap", "Keychain"],
    Gaming: ["Controller", "Gaming Chair", "Mousepad", "VR Strap", "RGB Lights", "Microphone"],
    Watches: ["Chronograph Watch", "Smartwatch Band", "Classic Watch", "Leather Strap", "Sport Watch"],
    Bags: ["Duffel Bag", "Laptop Bag", "Travel Bag", "Sling Bag", "Tote Bag", "Gym Bag"],
    "Home & Living": ["Lamp", "Cushion", "Organizer", "Mug Set", "Wall Shelf", "Aroma Diffuser"],
    Sports: ["Yoga Mat", "Dumbbells", "Water Bottle", "Running Gloves", "Resistance Bands", "Sports Cap"],
    Beauty: ["Skincare Kit", "Hair Dryer", "Face Serum", "Perfume", "Makeup Brush Set", "Body Lotion"]
  };

  const adjectivesPick = adjectives[(i * 7) % adjectives.length];
  const nouns = nounsByCat[category] || ["Item"];
  const nounPick = nouns[(i * 11) % nouns.length];
  return `${adjectivesPick} ${nounPick}`;
}

function makeDescription(title) {
  return `High quality ${title.toLowerCase()} built for everyday use.`;
}

function makeImage(category, i) {
  // Placeholder URLs; replace with real files later
  const slug = category.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return `/images/products/${slug}-${i + 1}.jpg`;
}

function slugify(input) {
  return String(input || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function run() {
  await connectDB();

  const mode = process.argv[2] || "";
  if (mode === "--wipe") {
    await Product.deleteMany({});
    console.log("Products collection wiped.");
  }

  const existing = await Product.countDocuments();
  if (existing > 0 && mode !== "--wipe") {
    console.log(
      `Products already exist (${existing}). Run "npm run seed:products -- --wipe" to recreate.`
    );
    process.exit(0);
  }

  const docs = [];
  for (const category of CATEGORIES) {
    const count = randInt(10, 15);
    for (let i = 0; i < count; i += 1) {
      const title = makeTitle(category, i);
      docs.push({
        slug: `${slugify(title)}-${slugify(category)}-${i + 1}`,
        title,
        description: makeDescription(title),
        price: randFloat(9.99, 249.99, 2),
        discount: randInt(0, 40),
        rating: randFloat(3.5, 5.0, 1),
        category,
        image: makeImage(category, i),
        stock: randInt(5, 150)
      });
    }
  }

  const inserted = await Product.insertMany(docs);
  console.log(`Seeded ${inserted.length} products across ${CATEGORIES.length} categories.`);
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});


require("dotenv").config();

const fs = require("fs");
const fsp = require("fs/promises");
const path = require("path");

const connectDB = require("../config/db");
const Product = require("../models/Product");

const OUT_DIR = path.join(__dirname, "..", "..", "public", "images", "products");
const PUBLIC_PREFIX = "/images/products";

const CATEGORIES = [
  { name: "Electronics", slug: "electronics", query: "electronics, gadget, headphone" },
  { name: "Fashion", slug: "fashion", query: "fashion, clothing" },
  { name: "Accessories", slug: "accessories", query: "accessories, wallet, sunglasses" },
  { name: "Gaming", slug: "gaming", query: "gaming, controller, headset" },
  { name: "Watches", slug: "watches", query: "watch, wristwatch" },
  { name: "Bags", slug: "bags", query: "bag, backpack, handbag" },
  { name: "Home & Living", slug: "home-living", query: "home, decor, lamp" },
  { name: "Sports", slug: "sports", query: "sports, fitness" },
  { name: "Beauty", slug: "beauty", query: "beauty, skincare, cosmetics" }
];

function sourceUrl({ query, lock }) {
  // Uses tag-based photos. "lock" helps make results stable per index.
  // Example: https://loremflickr.com/900/700/gaming?lock=3
  const tag = encodeURIComponent(query.split(",")[0].trim());
  return `https://loremflickr.com/900/700/${tag}?lock=${lock}`;
}

async function downloadJpg(url, outPath, { retries = 3 } = {}) {
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    const res = await fetch(url, { redirect: "follow" });
    if (!res.ok) {
      if (attempt === retries) throw new Error(`HTTP ${res.status} for ${url}`);
      continue;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 10_000) {
      if (attempt === retries) throw new Error(`Downloaded file too small from ${url}`);
      continue;
    }
    await fsp.writeFile(outPath, buf);
    return;
  }
}

async function ensureDir() {
  await fsp.mkdir(OUT_DIR, { recursive: true });
  // keep .gitkeep if present
}

async function assignCategoryImages({ categoryName, categorySlug }) {
  const products = await Product.find({ category: categoryName }).sort({ createdAt: 1 });
  if (products.length === 0) return { categoryName, updated: 0, downloaded: 0 };

  let downloaded = 0;
  let updated = 0;

  for (let i = 0; i < products.length; i += 1) {
    const filename = `${categorySlug}-${i + 1}.jpg`;
    const diskPath = path.join(OUT_DIR, filename);
    const publicPath = `${PUBLIC_PREFIX}/${filename}`;

    if (!fs.existsSync(diskPath)) {
      const meta = CATEGORIES.find((x) => x.name === categoryName);
      const url = sourceUrl({ query: meta?.query || categoryName, lock: i + 1 });
      await downloadJpg(url, diskPath);
      downloaded += 1;
    }

    if (products[i].image !== publicPath) {
      products[i].image = publicPath;
      await products[i].save();
      updated += 1;
    }
  }

  return { categoryName, updated, downloaded };
}

async function run() {
  await ensureDir();
  await connectDB();

  const results = [];
  for (const c of CATEGORIES) {
    const r = await assignCategoryImages({
      categoryName: c.name,
      categorySlug: c.slug
    });
    results.push(r);
    console.log(`[${c.name}] downloaded=${r.downloaded} updated=${r.updated}`);
  }

  const totalUpdated = results.reduce((a, x) => a + x.updated, 0);
  const totalDownloaded = results.reduce((a, x) => a + x.downloaded, 0);
  console.log(`Done. downloaded=${totalDownloaded} updated=${totalUpdated}`);
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});


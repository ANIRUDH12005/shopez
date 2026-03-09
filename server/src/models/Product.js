const mongoose = require("mongoose");

function slugify(input) {
  return String(input || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const productSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0, max: 100 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    category: { type: String, required: true, trim: true, index: true },
    image: { type: String, default: "" },
    stock: { type: Number, default: 0, min: 0 }
  },
  { timestamps: true }
);

productSchema.pre("validate", function preValidate(next) {
  if (!this.slug) {
    const base = slugify(this.title);
    // keep it deterministic-ish, but unique enough for seeds
    this.slug = `${base}-${Math.random().toString(16).slice(2, 8)}`;
  }
  next();
});

module.exports = mongoose.model("Product", productSchema);


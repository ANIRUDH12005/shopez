const Product = require("../models/Product");

function slugify(input) {
  return String(input || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function makeSlug(title) {
  const base = slugify(title);
  return `${base}-${Math.random().toString(16).slice(2, 8)}`;
}

// GET /api/products
exports.getProducts = async (req, res) => {
  try {
    const { category, q } = req.query;

    const filter = {};
    if (category) filter.category = category;
    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
        { category: { $regex: q, $options: "i" } }
      ];
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/products/:id
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/products (admin)
exports.createProduct = async (req, res) => {
  try {
    const {
      slug,
      title,
      description,
      price,
      discount,
      rating,
      category,
      image,
      stock
    } = req.body;

    const product = await Product.create({
      slug: slug || makeSlug(title),
      title,
      description,
      price,
      discount,
      rating,
      category,
      image,
      stock
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/products/:id (admin)
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const fields = [
      "slug",
      "title",
      "description",
      "price",
      "discount",
      "rating",
      "category",
      "image",
      "stock"
    ];
    for (const f of fields) {
      if (req.body[f] !== undefined) product[f] = req.body[f];
    }
    if (req.body.title !== undefined && req.body.slug === undefined) {
      product.slug = makeSlug(product.title);
    }

    const updated = await product.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/products/:id (admin)
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    await product.deleteOne();
    res.json({ message: "Product removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


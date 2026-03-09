const Order = require("../models/Order");
const Product = require("../models/Product");

function calcTotal(items) {
  return items.reduce((sum, x) => sum + x.price * x.quantity, 0);
}

// POST /api/orders (protected)
exports.createOrder = async (req, res) => {
  try {
    const { products, paymentMethod, shippingAddress } = req.body;

    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ message: "Order must include products" });
    }
    if (!paymentMethod) {
      return res.status(400).json({ message: "Payment method is required" });
    }
    if (!shippingAddress) {
      return res.status(400).json({ message: "Shipping address is required" });
    }

    // Snapshot product data & validate stock
    const normalized = [];
    for (const item of products) {
      const productId = item.product || item.productId || item._id;
      const qty = Number(item.quantity || 0);
      if (!productId || !Number.isFinite(qty) || qty <= 0) {
        return res.status(400).json({ message: "Invalid order items" });
      }

      const p = await Product.findById(productId);
      if (!p) return res.status(404).json({ message: "Product not found" });
      if (p.stock < qty) {
        return res.status(400).json({ message: `Insufficient stock for ${p.title}` });
      }

      // Decrement stock (simple, non-transactional)
      p.stock -= qty;
      await p.save();

      normalized.push({
        product: p._id,
        title: p.title,
        image: p.image,
        price: Number(p.price),
        quantity: qty
      });
    }

    const totalPrice = calcTotal(normalized);

    const order = await Order.create({
      user: req.user._id,
      products: normalized,
      totalPrice,
      paymentMethod,
      shippingAddress,
      orderStatus: "pending"
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/orders (protected; admin gets all, user gets own)
exports.getOrders = async (req, res) => {
  try {
    const filter = req.user?.role === "admin" ? {} : { user: req.user._id };
    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/orders/:id (protected; admin or owner)
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate("user", "name email role");
    if (!order) return res.status(404).json({ message: "Order not found" });

    const isOwner = String(order.user?._id || order.user) === String(req.user._id);
    const isAdmin = req.user?.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Not authorized" });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


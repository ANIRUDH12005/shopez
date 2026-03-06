const Trade = require("../models/Trade");
const Stock = require("../models/Stock");
const User = require("../models/User");


// BUY STOCK
exports.buyStock = async (req, res) => {

  try {

    const { stockId, quantity } = req.body;

    const stock = await Stock.findById(stockId);

    if (!stock) {
      return res.status(404).json({ message: "Stock not found" });
    }

    const totalCost = stock.price * quantity;

    const user = await User.findById(req.user._id);

    if (user.balance < totalCost) {
      return res.status(400).json({ message: "Insufficient balance" });
    }

    user.balance -= totalCost;
    await user.save();

    const trade = await Trade.create({
      user: user._id,
      stock: stock._id,
      quantity,
      price: stock.price,
      type: "buy"
    });

    res.status(201).json(trade);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

};



// SELL STOCK
exports.sellStock = async (req, res) => {

  try {

    const { stockId, quantity } = req.body;

    const stock = await Stock.findById(stockId);

    const user = await User.findById(req.user._id);

    const totalValue = stock.price * quantity;

    user.balance += totalValue;
    await user.save();

    const trade = await Trade.create({
      user: user._id,
      stock: stock._id,
      quantity,
      price: stock.price,
      type: "sell"
    });

    res.status(201).json(trade);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

};

// GET TRADE HISTORY

exports.getTradeHistory = async (req, res) => {

  try {

    const trades = await Trade.find({ user: req.user._id })
      .populate("stock", "symbol companyName price")
      .sort({ createdAt: -1 });

    const tradeHistory = trades.map(trade => {

      const currentValue = trade.stock.price * trade.quantity;
      const tradeValue = trade.price * trade.quantity;

      const profitLoss = trade.type === "buy"
        ? currentValue - tradeValue
        : tradeValue - currentValue;

      return {
        stock: trade.stock.symbol,
        company: trade.stock.companyName,
        type: trade.type,
        quantity: trade.quantity,
        tradePrice: trade.price,
        currentPrice: trade.stock.price,
        profitLoss
      };

    });

    res.json(tradeHistory);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

};
const Stock = require("../models/Stock");
const Trade = require("../models/Trade");
const User = require("../models/User");

exports.getDashboard = async (req, res) => {

  try {

    const stocks = await Stock.find();

    const trades = await Trade.find({ user: req.user._id })
      .populate("stock");

    const user = await User.findById(req.user._id);

    let portfolioValue = 0;

    trades.forEach(trade => {

      const currentValue = trade.stock.price * trade.quantity;

      if (trade.type === "buy") {
        portfolioValue += currentValue;
      }

      if (trade.type === "sell") {
        portfolioValue -= currentValue;
      }

    });

    res.json({
      totalStocks: stocks.length,
      availableBalance: user.balance,
      portfolioValue,
      stocks
    });

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

};
const Trade = require("../models/Trade");

exports.getPortfolio = async (req, res) => {

  try {

    const trades = await Trade.find({ user: req.user._id })
      .populate("stock");

    const portfolio = {};

    trades.forEach(trade => {

      const stockId = trade.stock._id;

      if (!portfolio[stockId]) {
        portfolio[stockId] = {
          stock: trade.stock.companyName,
          symbol: trade.stock.symbol,
          quantity: 0,
          totalInvestment: 0
        };
      }

      if (trade.type === "buy") {

        portfolio[stockId].quantity += trade.quantity;
        portfolio[stockId].totalInvestment += trade.quantity * trade.price;

      }

      if (trade.type === "sell") {

        portfolio[stockId].quantity -= trade.quantity;
        portfolio[stockId].totalInvestment -= trade.quantity * trade.price;

      }

    });

    res.json(Object.values(portfolio));

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

};
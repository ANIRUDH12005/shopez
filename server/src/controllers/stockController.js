const Stock = require("../models/Stock");

// Add Stock
exports.createStock = async (req, res) => {

  try {

    const { symbol, companyName, price, marketCap, sector } = req.body;

    const stock = await Stock.create({
      symbol,
      companyName,
      price,
      marketCap,
      sector
    });

    res.status(201).json(stock);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

};


// Get All Stocks
exports.getStocks = async (req, res) => {

  try {

    const stocks = await Stock.find();

    res.json(stocks);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

};


// Get Single Stock
exports.getStockById = async (req, res) => {

  try {

    const stock = await Stock.findById(req.params.id);

    res.json(stock);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

};

// UPDATE STOCK
exports.updateStock = async (req, res) => {

  try {

    const stock = await Stock.findById(req.params.id);

    if (!stock) {
      return res.status(404).json({ message: "Stock not found" });
    }

    stock.symbol = req.body.symbol || stock.symbol;
    stock.companyName = req.body.companyName || stock.companyName;
    stock.price = req.body.price || stock.price;
    stock.marketCap = req.body.marketCap || stock.marketCap;
    stock.sector = req.body.sector || stock.sector;

    const updatedStock = await stock.save();

    res.json(updatedStock);

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

};



// DELETE STOCK
exports.deleteStock = async (req, res) => {

  try {

    const stock = await Stock.findById(req.params.id);

    if (!stock) {
      return res.status(404).json({ message: "Stock not found" });
    }

    await stock.deleteOne();

    res.json({ message: "Stock removed" });

  } catch (error) {

    res.status(500).json({ message: error.message });

  }

};
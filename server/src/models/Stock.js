const mongoose = require("mongoose");

const stockSchema = new mongoose.Schema(
{
  symbol: {
    type: String,
    required: true,
    unique: true
  },

  companyName: {
    type: String,
    required: true
  },

  price: {
    type: Number,
    required: true
  },

  marketCap: {
    type: Number
  },

  sector: {
    type: String
  }

},
{
  timestamps: true
}
);

module.exports = mongoose.model("Stock", stockSchema);
const express = require("express");
const router = express.Router();

const {
  createStock,
  getStocks,
  getStockById,
  updateStock,
  deleteStock
} = require("../controllers/stockController");

const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");

/**
 * @swagger
 * /api/stocks:
 *   post:
 *     summary: Create stock (Admin only)
 *     tags: [Stocks]
 *     security:
 *       - bearerAuth: []
 */

router.post("/", protect, admin, createStock);

/**
 * @swagger
 * /api/stocks:
 *   get:
 *     summary: Get all stocks
 *     tags: [Stocks]
 *     responses:
 *       200:
 *         description: List of stocks
 */
router.get("/", getStocks);
router.get("/:id", getStockById);

router.put("/:id", protect, admin, updateStock);
router.delete("/:id", protect, admin, deleteStock);

module.exports = router;
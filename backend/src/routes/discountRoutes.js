const express = require("express");

const router = express.Router();

const {
  getDiscounts,
  getDiscountById,
  createDiscount,
  updateDiscount,
  deleteDiscount,
} = require("../controllers/discountController");

// Get All Discounts
router.get("/", getDiscounts);

// Get Single Discount
router.get("/:id", getDiscountById);

// Create Discount
router.post("/", createDiscount);

// Update Discount
router.put("/:id", updateDiscount);

// Delete Discount
router.delete("/:id", deleteDiscount);

module.exports = router;

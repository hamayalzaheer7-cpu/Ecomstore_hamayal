const mongoose = require("mongoose");
const Discount = require("../models/Discount");

// Find Discount using MongoDB ID, Firebase ID or Coupon Code
const findDiscount = (id) => {
  if (mongoose.isValidObjectId(id)) {
    return Discount.findOne({
      $or: [{ _id: id }, { id: id }, { code: id.toUpperCase() }],
    });
  }

  return Discount.findOne({
    $or: [{ id: id }, { code: id.toUpperCase() }],
  });
};

// Get All Discounts
const getDiscounts = async (req, res) => {
  try {
    const discounts = await Discount.find().sort({ createdAt: -1 });

    res.status(200).json(discounts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Single Discount
const getDiscountById = async (req, res) => {
  try {
    const discount = await findDiscount(req.params.id);

    if (!discount) {
      return res.status(404).json({
        message: "Discount not found",
      });
    }

    res.status(200).json(discount);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create Discount
const createDiscount = async (req, res) => {
  try {
    const discount = await Discount.create(req.body);

    res.status(201).json({
      message: "Discount created successfully",
      discount,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update Discount
const updateDiscount = async (req, res) => {
  try {
    const discount = await findDiscount(req.params.id);

    if (!discount) {
      return res.status(404).json({
        message: "Discount not found",
      });
    }

    Object.assign(discount, req.body);

    await discount.save();

    res.status(200).json({
      message: "Discount updated successfully",
      discount,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete Discount
const deleteDiscount = async (req, res) => {
  try {
    const discount = await findDiscount(req.params.id);

    if (!discount) {
      return res.status(404).json({
        message: "Discount not found",
      });
    }

    await discount.deleteOne();

    res.status(200).json({
      message: "Discount deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDiscounts,
  getDiscountById,
  createDiscount,
  updateDiscount,
  deleteDiscount,
};

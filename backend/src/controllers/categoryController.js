const mongoose = require("mongoose");
const Category = require("../models/Category");

// Find Category using MongoDB ID or Firebase ID
const findCategory = (id) => {
  if (mongoose.isValidObjectId(id)) {
    return Category.findOne({
      $or: [{ _id: id }, { id: id }],
    });
  }

  return Category.findOne({ id: id });
};

// Get All Categories
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find();

    res.status(200).json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Single Category
const getCategoryById = async (req, res) => {
  try {
    const category = await findCategory(req.params.id);

    if (!category) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    res.status(200).json(category);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create Category
const createCategory = async (req, res) => {
  try {
    const category = await Category.create(req.body);

    res.status(201).json({
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update Category
const updateCategory = async (req, res) => {
  try {
    const category = await findCategory(req.params.id);

    if (!category) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    Object.assign(category, req.body);

    await category.save();

    res.status(200).json({
      message: "Category updated successfully",
      category,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete Category
const deleteCategory = async (req, res) => {
  try {
    const category = await findCategory(req.params.id);

    if (!category) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    await category.deleteOne();

    res.status(200).json({
      message: "Category deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};

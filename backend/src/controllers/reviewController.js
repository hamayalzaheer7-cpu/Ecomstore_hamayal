const mongoose = require("mongoose");
const Review = require("../models/Review");

// Find Review using MongoDB ID or Firebase ID
const findReview = (id) => {
  if (mongoose.isValidObjectId(id)) {
    return Review.findOne({
      $or: [{ _id: id }, { id: id }],
    });
  }

  return Review.findOne({ id: id });
};

// Get All Reviews
const getReviews = async (req, res) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 });

    res.status(200).json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Single Review
const getReviewById = async (req, res) => {
  try {
    const review = await findReview(req.params.id);

    if (!review) {
      return res.status(404).json({
        message: "Review not found",
      });
    }

    res.status(200).json(review);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create Review
const createReview = async (req, res) => {
  try {
    const review = await Review.create(req.body);

    res.status(201).json({
      message: "Review created successfully",
      review,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update Review
const updateReview = async (req, res) => {
  try {
    const review = await findReview(req.params.id);

    if (!review) {
      return res.status(404).json({
        message: "Review not found",
      });
    }

    Object.assign(review, req.body);

    await review.save();

    res.status(200).json({
      message: "Review updated successfully",
      review,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete Review
const deleteReview = async (req, res) => {
  try {
    const review = await findReview(req.params.id);

    if (!review) {
      return res.status(404).json({
        message: "Review not found",
      });
    }

    await review.deleteOne();

    res.status(200).json({
      message: "Review deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getReviews,
  getReviewById,
  createReview,
  updateReview,
  deleteReview,
};

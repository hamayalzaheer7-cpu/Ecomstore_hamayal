const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    id: String,

    productId: String,

    userId: String,

    userName: String,

    customerId: String,

    customerName: String,

    rating: {
      type: Number,
      min: 1,
      max: 5,
    },

    comment: String,

    reviewText: String,

    status: {
      type: String,
      default: "pending",
    },

    showOnHome: {
      type: Boolean,
      default: false,
    },

    approvedAt: Date,

    date: String,
  },
  {
    timestamps: true,
    strict: false,
  },
);

module.exports = mongoose.model("Review", reviewSchema);

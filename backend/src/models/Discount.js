const mongoose = require("mongoose");

const discountSchema = new mongoose.Schema(
  {
    id: String,

    code: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    description: String,

    type: String,

    value: Number,

    minOrder: Number,

    expiry: String,

    active: {
      type: Boolean,
      default: true,
    },

    discountType: String,

    discountValue: Number,

    minOrderAmount: Number,

    maxDiscount: Number,

    startDate: Date,

    endDate: Date,

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    strict: false,
  },
);

module.exports = mongoose.model("Discount", discountSchema);

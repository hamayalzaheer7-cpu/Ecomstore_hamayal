const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    id: Number,

    name: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      default: "",
    },

    price: {
      type: Number,
      required: true,
    },

    category: String,

    image: String,

    images: {
      type: [String],
      default: [],
    },

    discountPercent: {
      type: Number,
      default: 0,
    },

    tags: {
      type: [String],
      default: [],
    },

    tag: String,

    stock: {
      type: Number,
      default: 0,
    },

    sizes: {
      type: [String],
      default: [],
    },

    colors: {
      type: [String],
      default: [],
    },

    featured: {
      type: Boolean,
      default: false,
    },

    isFeatured: {
      type: Boolean,
      default: false,
    },

    showOnStore: {
      type: Boolean,
      default: true,
    },

    isHidden: {
      type: Boolean,
      default: false,
    },

    showOnStore: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    strict: false,
  },
);

module.exports = mongoose.model("Product", productSchema);

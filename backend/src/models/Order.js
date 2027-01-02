const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    id: String,

    orderId: String,

    orderNumber: String,

    orderDate: String,

    customerId: String,

    customerName: String,

    customerEmail: String,

    customerPhone: String,

    customer: mongoose.Schema.Types.Mixed,

    products: [mongoose.Schema.Types.Mixed],

    items: [mongoose.Schema.Types.Mixed],

    subtotal: Number,

    shipping: Number,

    deliveryCharges: Number,

    discount: Number,

    discountAmount: Number,

    total: Number,

    paymentMethod: String,

    paymentStatus: String,

    status: String,

    orderStatus: String,

    deliveryAddress: mongoose.Schema.Types.Mixed,

    shippingAddress: mongoose.Schema.Types.Mixed,
  },
  {
    timestamps: true,
    strict: false,
  },
);

module.exports = mongoose.model("Order", orderSchema);

import { useState } from "react";

function Checkout({ cart, setCart, onBack }) {
  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
  });

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponMessage, setCouponMessage] = useState("");

  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");

  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  const shipping = subtotal >= 5000 ? 0 : 200;

  const discountAmount = appliedCoupon
    ? Math.min(
        appliedCoupon.type === "percentage"
          ? (subtotal * appliedCoupon.value) / 100
          : appliedCoupon.value,
        subtotal,
      )
    : 0;

  const total = subtotal - discountAmount + shipping;

  const handleChange = (e) => {
    setCustomer({
      ...customer,
      [e.target.name]: e.target.value,
    });
  };

  const getToday = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const applyCoupon = () => {
    const code = couponCode.trim().toUpperCase();

    if (!code) {
      setCouponMessage("Please enter a coupon code.");
      return;
    }

    const coupons = JSON.parse(localStorage.getItem("elan-discounts") || "[]");

    const coupon = coupons.find((item) => item.code.toUpperCase() === code);

    if (!coupon) {
      setCouponMessage("Invalid coupon code.");
      return;
    }

    if (!coupon.active) {
      setCouponMessage("This coupon is inactive.");
      return;
    }

    if (coupon.expiry < getToday()) {
      setCouponMessage("This coupon has expired.");
      return;
    }

    if (subtotal < Number(coupon.minOrder || 0)) {
      setCouponMessage(
        `Minimum order should be Rs. ${Number(coupon.minOrder).toLocaleString()}.`,
      );
      return;
    }

    if (
      coupon.type === "percentage" &&
      (coupon.value <= 0 || coupon.value > 100)
    ) {
      setCouponMessage("Invalid discount value.");
      return;
    }

    if (coupon.type === "fixed" && coupon.value <= 0) {
      setCouponMessage("Invalid discount value.");
      return;
    }

    setAppliedCoupon(coupon);
    setCouponCode(code);
    setCouponMessage("Coupon applied successfully!");
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponMessage("Coupon removed.");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (cart.length === 0) return;

    const orderId = "ELAN" + Date.now().toString().slice(-6);

    const newOrder = {
      orderId,
      customer,
      products: cart,
      subtotal,
      shipping,
      discountCode: appliedCoupon ? appliedCoupon.code : "",
      discountAmount,
      total,
      paymentMethod: "Cash on Delivery",
      orderDate: new Date().toLocaleString(),
      status: "Pending",
    };

    const savedOrders = JSON.parse(localStorage.getItem("elan-orders") || "[]");

    localStorage.setItem(
      "elan-orders",
      JSON.stringify([...savedOrders, newOrder]),
    );

    setOrderNumber(orderId);
    setCart([]);
    setOrderPlaced(true);
  };

  if (orderPlaced) {
    return (
      <section className="checkout-success">
        <div className="success-icon">✓</div>
        <h2>Order Placed Successfully!</h2>
        <p>Thank you for shopping with ÉLAN STUDIO.</p>
        <h3>Order ID: {orderNumber}</h3>
        <p>Your order has been received and is being processed.</p>
        <button onClick={onBack}>Continue Shopping</button>
      </section>
    );
  }

  return (
    <section className="checkout-section">
      <div className="checkout-heading">
        <p>ÉLAN STUDIO</p>
        <h2>Checkout</h2>
        <span>Complete your order details below</span>
      </div>

      <div className="checkout-container">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <h3>Delivery Information</h3>

          <label>Full Name</label>
          <input
            type="text"
            name="name"
            value={customer.name}
            onChange={handleChange}
            placeholder="Enter your full name"
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            value={customer.email}
            onChange={handleChange}
            placeholder="Enter your email"
            required
          />

          <label>Phone Number</label>
          <input
            type="tel"
            name="phone"
            value={customer.phone}
            onChange={handleChange}
            placeholder="03XXXXXXXXX"
            pattern="03[0-9]{9}"
            title="Enter a valid Pakistani mobile number"
            required
          />

          <label>Complete Address</label>
          <textarea
            name="address"
            value={customer.address}
            onChange={handleChange}
            placeholder="House number, street, area..."
            required
          />

          <label>City</label>
          <input
            type="text"
            name="city"
            value={customer.city}
            onChange={handleChange}
            placeholder="Enter your city"
            required
          />

          <h3>Payment Method</h3>

          <div className="payment-option">
            <input type="radio" checked readOnly />
            <span>Cash on Delivery</span>
          </div>

          <button
            type="submit"
            className="place-order-btn"
            disabled={cart.length === 0}
          >
            Place Order — Rs. {total.toLocaleString("en-PK")}
          </button>
        </form>

        <div className="checkout-summary">
          <h3>Order Summary</h3>

          {cart.map((item) => (
            <div className="checkout-item" key={item.id}>
              <div>
                <h4>{item.name}</h4>
                <p>Quantity: {item.quantity}</p>
              </div>

              <strong>
                Rs. {(item.price * item.quantity).toLocaleString("en-PK")}
              </strong>
            </div>
          ))}

          {/* COUPON */}
          <div className="coupon-box">
            <h4>Have a Discount Code?</h4>

            <div className="coupon-input">
              <input
                type="text"
                placeholder="Enter coupon code"
                value={couponCode}
                onChange={(e) => {
                  setCouponCode(e.target.value);
                  setCouponMessage("");
                }}
                disabled={!!appliedCoupon}
              />

              {appliedCoupon ? (
                <button type="button" onClick={removeCoupon}>
                  Remove
                </button>
              ) : (
                <button type="button" onClick={applyCoupon}>
                  Apply
                </button>
              )}
            </div>

            {couponMessage && (
              <p className={appliedCoupon ? "coupon-success" : "coupon-error"}>
                {couponMessage}
              </p>
            )}
          </div>

          <div className="summary-line">
            <span>Subtotal</span>
            <span>Rs. {subtotal.toLocaleString("en-PK")}</span>
          </div>

          {appliedCoupon && (
            <div className="summary-line">
              <span>Discount ({appliedCoupon.code})</span>
              <span>- Rs. {discountAmount.toLocaleString("en-PK")}</span>
            </div>
          )}

          <div className="summary-line">
            <span>Shipping</span>
            <span>
              {shipping === 0
                ? "FREE"
                : `Rs. ${shipping.toLocaleString("en-PK")}`}
            </span>
          </div>

          <div className="summary-total">
            <strong>Total</strong>
            <strong>Rs. {total.toLocaleString("en-PK")}</strong>
          </div>

          <p className="shipping-note">
            {shipping === 0
              ? "You have unlocked free shipping!"
              : `Add Rs. ${(5000 - subtotal).toLocaleString("en-PK")} more for free shipping.`}
          </p>

          <button type="button" onClick={onBack} className="back-shopping">
            ← Back to Shopping
          </button>
        </div>
      </div>
    </section>
  );
}

export default Checkout;

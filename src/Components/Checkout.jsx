import { useState } from "react";

function Checkout({ cart, setCart, onBack }) {
  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
  });

  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");

  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  const shipping = subtotal >= 5000 ? 0 : 200;
  const total = subtotal + shipping;

  const handleChange = (e) => {
    setCustomer({
      ...customer,
      [e.target.name]: e.target.value,
    });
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
            type="number"
            name="phone"
            value={customer.phone}
            onChange={handleChange}
            placeholder="03-------"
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
            Place Order — Rs. {total.toLocaleString()}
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
                Rs. {(item.price * item.quantity).toLocaleString()}
              </strong>
            </div>
          ))}

          <div className="summary-line">
            <span>Subtotal</span>
            <span>Rs. {subtotal.toLocaleString()}</span>
          </div>

          <div className="summary-line">
            <span>Shipping</span>
            <span>{shipping === 0 ? "FREE" : `Rs. ${shipping}`}</span>
          </div>

          <div className="summary-total">
            <strong>Total</strong>
            <strong>Rs. {total.toLocaleString()}</strong>
          </div>

          <p className="shipping-note">
            {shipping === 0
              ? "You have unlocked free shipping!"
              : `Add Rs. ${(5000 - subtotal).toLocaleString()} more for free shipping.`}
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

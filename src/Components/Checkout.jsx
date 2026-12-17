import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

function getCustomerInfo() {
  const loggedInCustomer = JSON.parse(
    localStorage.getItem("elan-customer-login") || "null",
  );

  const customers = JSON.parse(localStorage.getItem("elan-customers") || "[]");

  const registeredCustomer = customers.find(
    (item) => String(item.id) === String(loggedInCustomer?.id),
  );

  const allAddresses = JSON.parse(
    localStorage.getItem("elan-addresses") || "{}",
  );

  const addresses = loggedInCustomer?.id
    ? allAddresses[loggedInCustomer.id] || []
    : [];

  const firstAddress = addresses[0] || {};

  return {
    customer: {
      id: loggedInCustomer?.id || null,
      name:
        firstAddress.fullName ||
        registeredCustomer?.name ||
        loggedInCustomer?.name ||
        "",
      email: registeredCustomer?.email || loggedInCustomer?.email || "",
      phone: firstAddress.phone || registeredCustomer?.phone || "",
      address: firstAddress.address || registeredCustomer?.address || "",
      city: firstAddress.city || "",
      postalCode: firstAddress.postalCode || "",
    },
    addresses,
    selectedAddressId: firstAddress.id ? String(firstAddress.id) : "",
  };
}

function Checkout({ cart, setCart, onBack }) {
  const navigate = useNavigate();
  const location = useLocation();

  // Check customer login
  const [isLoggedIn] = useState(() => {
    const customer = JSON.parse(
      localStorage.getItem("elan-customer-login") || "null",
    );

    return Boolean(customer?.id);
  });

  // Login required for checkout
  useEffect(() => {
    if (!isLoggedIn) {
      alert("Please login before proceeding to checkout.");

      navigate("/customer-login", {
        state: { from: location.pathname },
        replace: true,
      });
    }
  }, [isLoggedIn, navigate, location.pathname]);

  const [initialData] = useState(getCustomerInfo);

  const [savedAddresses] = useState(initialData.addresses);

  const [selectedAddressId, setSelectedAddressId] = useState(
    initialData.selectedAddressId,
  );

  const [customerDetails, setCustomerDetails] = useState(initialData.customer);

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponMessage, setCouponMessage] = useState("");

  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");

  // Order calculations
  const subtotal = cart.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.quantity || 0),
    0,
  );

  const shipping = subtotal >= 5000 ? 0 : 200;

  const discountAmount = appliedCoupon
    ? Math.min(
        appliedCoupon.type === "percentage"
          ? (subtotal * Number(appliedCoupon.value)) / 100
          : Number(appliedCoupon.value),
        subtotal,
      )
    : 0;

  const total = subtotal - discountAmount + shipping;

  // Customer details update
  const handleChange = (e) => {
    const { name, value } = e.target;

    setCustomerDetails((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (["name", "phone", "address", "city", "postalCode"].includes(name)) {
      setSelectedAddressId("");
    }
  };

  // Saved address select
  const handleAddressSelect = (e) => {
    const addressId = e.target.value;

    setSelectedAddressId(addressId);

    const selectedAddress = savedAddresses.find(
      (item) => String(item.id) === addressId,
    );

    if (selectedAddress) {
      setCustomerDetails((previous) => ({
        ...previous,
        name: selectedAddress.fullName || "",
        phone: selectedAddress.phone || "",
        address: selectedAddress.address || "",
        city: selectedAddress.city || "",
        postalCode: selectedAddress.postalCode || "",
      }));
    }
  };

  const getToday = () => {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // Apply coupon
  const applyCoupon = () => {
    const code = couponCode.trim().toUpperCase();

    if (!code) {
      setCouponMessage("Please enter a coupon code.");
      return;
    }

    const coupons = JSON.parse(localStorage.getItem("elan-discounts") || "[]");

    const coupon = coupons.find(
      (item) => String(item.code).toUpperCase() === code,
    );

    if (!coupon) {
      setCouponMessage("Invalid coupon code.");
      return;
    }

    if (!coupon.active) {
      setCouponMessage("This coupon is inactive.");
      return;
    }

    if (coupon.expiry && coupon.expiry < getToday()) {
      setCouponMessage("This coupon has expired.");
      return;
    }

    if (subtotal < Number(coupon.minOrder || 0)) {
      setCouponMessage(
        `Minimum order should be Rs. ${Number(coupon.minOrder).toLocaleString(
          "en-PK",
        )}.`,
      );
      return;
    }

    const couponValue = Number(coupon.value);

    if (
      coupon.type === "percentage" &&
      (couponValue <= 0 || couponValue > 100)
    ) {
      setCouponMessage("Invalid discount value.");
      return;
    }

    if (coupon.type === "fixed" && couponValue <= 0) {
      setCouponMessage("Invalid discount value.");
      return;
    }

    setAppliedCoupon(coupon);
    setCouponCode(code);
    setCouponMessage("Coupon applied successfully!");
  };

  // Remove coupon
  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponMessage("Coupon removed.");
  };

  // Place order
  const handleSubmit = (e) => {
    e.preventDefault();

    // Login dobara verify karo
    const loggedInCustomer = JSON.parse(
      localStorage.getItem("elan-customer-login") || "null",
    );

    if (!loggedInCustomer?.id) {
      alert("Please login before placing an order.");

      navigate("/customer-login", {
        state: { from: location.pathname },
      });

      return;
    }

    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    if (!customerDetails.name.trim()) {
      alert("Please enter your full name.");
      return;
    }

    if (!customerDetails.phone.trim()) {
      alert("Please enter your phone number.");
      return;
    }

    if (!customerDetails.address.trim()) {
      alert("Please enter your delivery address.");
      return;
    }

    if (!customerDetails.city.trim()) {
      alert("Please enter your city.");
      return;
    }

    const orderId = "ELAN" + Date.now().toString().slice(-6);

    const newOrder = {
      id: orderId,
      orderId,

      customerId: loggedInCustomer.id,
      customerName: customerDetails.name,
      customerEmail: loggedInCustomer.email,
      customerPhone: customerDetails.phone,
      email: loggedInCustomer.email,

      customer: {
        id: loggedInCustomer.id,
        name: customerDetails.name,
        email: loggedInCustomer.email,
        phone: customerDetails.phone,
        address: customerDetails.address,
        city: customerDetails.city,
        postalCode: customerDetails.postalCode,
      },

      deliveryAddress: {
        fullName: customerDetails.name,
        phone: customerDetails.phone,
        address: customerDetails.address,
        city: customerDetails.city,
        postalCode: customerDetails.postalCode,
      },

      savedAddressId: selectedAddressId || null,

      // Product details including selected size and colour
      products: cart.map((item) => ({
        ...item,
        quantity: Number(item.quantity),
        price: Number(item.price),
        selectedSize: item.selectedSize || "",
        selectedColor: item.selectedColor || "",
      })),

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

  // Guest customer ko checkout display na karo
  if (!isLoggedIn) {
    return null;
  }

  // Order success screen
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

          {savedAddresses.length > 0 && (
            <div className="saved-address-select">
              <label>Select Saved Address</label>

              <select value={selectedAddressId} onChange={handleAddressSelect}>
                <option value="">Enter Address Manually</option>

                {savedAddresses.map((item) => (
                  <option key={item.id} value={String(item.id)}>
                    {item.fullName} - {item.city} - {item.address}
                  </option>
                ))}
              </select>
            </div>
          )}

          <label>Full Name</label>
          <input
            type="text"
            name="name"
            value={customerDetails.name}
            onChange={handleChange}
            placeholder="Enter your full name"
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            value={customerDetails.email}
            onChange={handleChange}
            placeholder="Enter your email"
            required
          />

          <label>Phone Number</label>
          <input
            type="tel"
            name="phone"
            value={customerDetails.phone}
            onChange={handleChange}
            placeholder="03XXXXXXXXX"
            pattern="03[0-9]{9}"
            title="Enter a valid Pakistani mobile number"
            required
          />

          <label>Complete Address</label>
          <textarea
            name="address"
            value={customerDetails.address}
            onChange={handleChange}
            placeholder="House number, street, area..."
            required
          />

          <label>City</label>
          <input
            type="text"
            name="city"
            value={customerDetails.city}
            onChange={handleChange}
            placeholder="Enter your city"
            required
          />

          <label>Postal Code</label>
          <input
            type="text"
            name="postalCode"
            value={customerDetails.postalCode}
            onChange={handleChange}
            placeholder="Enter postal code"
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

          {cart.map((item, index) => (
            <div
              className="checkout-item"
              key={`${item.id}-${item.selectedSize || "no-size"}-${item.selectedColor || "no-color"}-${index}`}
            >
              <div>
                <h4>{item.name}</h4>

                {item.selectedSize && <p>Size: {item.selectedSize}</p>}

                {item.selectedColor && <p>Colour: {item.selectedColor}</p>}

                <p>Quantity: {item.quantity}</p>
              </div>

              <strong>
                Rs.{" "}
                {(Number(item.price) * Number(item.quantity)).toLocaleString(
                  "en-PK",
                )}
              </strong>
            </div>
          ))}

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
              : `Add Rs. ${(5000 - subtotal).toLocaleString(
                  "en-PK",
                )} more for free shipping.`}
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

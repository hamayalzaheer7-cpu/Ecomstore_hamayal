import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

function getCustomerInfo() {
  const loggedInCustomer = JSON.parse(
    localStorage.getItem("elan-customer-login") || "null",
  );

  const customers = JSON.parse(localStorage.getItem("elan-customers") || "[]");

  const customerId = loggedInCustomer?.id || loggedInCustomer?._id;

  const registeredCustomer = customers.find(
    (item) => String(item.id || item._id) === String(customerId),
  );

  const allAddresses = JSON.parse(
    localStorage.getItem("elan-addresses") || "{}",
  );

  const addresses = customerId ? allAddresses[customerId] || [] : [];

  const firstAddress = addresses[0] || {};

  return {
    customer: {
      id: customerId || null,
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

function getToday() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function validateCoupon(coupon, subtotal) {
  if (!coupon) {
    return "Invalid coupon code.";
  }

  const isActive = coupon.active ?? coupon.isActive;

  if (!isActive) {
    return "This coupon is inactive.";
  }

  const expiry = coupon.expiry || coupon.endDate;

  if (expiry && expiry < getToday()) {
    return "This coupon has expired.";
  }

  const minimumOrder = Number(coupon.minOrder ?? coupon.minOrderAmount ?? 0);

  if (subtotal < minimumOrder) {
    return `Minimum order should be Rs. ${minimumOrder.toLocaleString("en-PK")}.`;
  }

  const type = coupon.type || coupon.discountType;
  const value = Number(coupon.value ?? coupon.discountValue);

  if (
    !Number.isFinite(value) ||
    value <= 0 ||
    (type === "percentage" && value > 100) ||
    !["percentage", "fixed"].includes(type)
  ) {
    return "Invalid discount value.";
  }

  return "";
}

function calculateDiscount(coupon, subtotal) {
  if (!coupon) return 0;

  const type = coupon.type || coupon.discountType;
  const value = Number(coupon.value ?? coupon.discountValue);

  const amount = type === "percentage" ? (subtotal * value) / 100 : value;

  return Math.min(amount, subtotal);
}

async function fetchCoupons(token) {
  const response = await fetch("http://localhost:5000/api/discounts", {
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
    },
  });

  if (!response.ok) {
    throw new Error("Unable to fetch discount coupons.");
  }

  const result = await response.json();

  return Array.isArray(result) ? result : result.discounts || [];
}

function Checkout({ cart, setCart, onBack }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [isLoggedIn] = useState(() => {
    const customer = JSON.parse(
      localStorage.getItem("elan-customer-login") || "null",
    );

    return Boolean(customer?.id || customer?._id);
  });

  const [isSaving, setIsSaving] = useState(false);
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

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

  const discountAmount = calculateDiscount(appliedCoupon, subtotal);

  const total = subtotal - discountAmount + shipping;

  // Customer information changes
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

  // Saved address selection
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

  // Apply coupon from MongoDB
  const applyCoupon = async () => {
    const code = couponCode.trim().toUpperCase();

    if (!code) {
      setCouponMessage("Please enter a coupon code.");
      return;
    }

    if (isApplyingCoupon) return;

    try {
      setIsApplyingCoupon(true);
      setCouponMessage("");

      const token = localStorage.getItem("elan-customer-token");
      const coupons = await fetchCoupons(token);

      const coupon = coupons.find(
        (item) => String(item.code || "").toUpperCase() === code,
      );

      const validationMessage = validateCoupon(coupon, subtotal);

      if (validationMessage) {
        setAppliedCoupon(null);
        setCouponMessage(validationMessage);
        return;
      }

      setAppliedCoupon(coupon);
      setCouponCode(code);
      setCouponMessage("Coupon applied successfully!");
    } catch (error) {
      console.error("Coupon fetching error:", error);
      setCouponMessage("Unable to verify coupon. Please try again.");
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  // Remove applied coupon
  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponMessage("Coupon removed.");
  };

  // Place order in MongoDB
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSaving) return;

    const loggedInCustomer = JSON.parse(
      localStorage.getItem("elan-customer-login") || "null",
    );

    const customerId = loggedInCustomer?.id || loggedInCustomer?._id;

    if (!customerId) {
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

    try {
      setIsSaving(true);

      const token = localStorage.getItem("elan-customer-token");

      let finalCoupon = null;

      // Verify coupon again before placing order
      if (appliedCoupon) {
        const coupons = await fetchCoupons(token);

        finalCoupon = coupons.find(
          (item) =>
            String(item.code || "").toUpperCase() ===
            appliedCoupon.code.toUpperCase(),
        );

        const validationMessage = validateCoupon(finalCoupon, subtotal);

        if (validationMessage) {
          setAppliedCoupon(null);
          setCouponMessage(validationMessage);

          alert(
            "Your coupon is no longer valid. Please apply another coupon or continue without it.",
          );

          return;
        }
      }

      const finalDiscountAmount = calculateDiscount(finalCoupon, subtotal);

      const finalTotal = subtotal - finalDiscountAmount + shipping;

      const orderId = "ELAN" + Date.now().toString().slice(-6);

      const newOrder = {
        id: orderId,
        orderId,

        customerId,
        customerName: customerDetails.name,
        customerEmail: customerDetails.email || loggedInCustomer.email || "",
        customerPhone: customerDetails.phone,
        email: customerDetails.email || loggedInCustomer.email || "",

        customer: {
          id: customerId,
          name: customerDetails.name,
          email: customerDetails.email || loggedInCustomer.email || "",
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

        products: cart.map((item) => ({
          ...item,
          quantity: Number(item.quantity),
          price: Number(item.price),
          selectedSize: item.selectedSize || "",
          selectedColor: item.selectedColor || "",
        })),

        subtotal,
        shipping,

        discountCode: finalCoupon ? finalCoupon.code : "",
        discountAmount: finalDiscountAmount,
        total: finalTotal,

        paymentMethod: "Cash on Delivery",
        orderDate: new Date().toLocaleString(),
        status: "Pending",
        createdAt: new Date().toISOString(),
      };

      // Save order through MongoDB API
      const response = await fetch("http://localhost:5000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify(newOrder),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save your order.");
      }

      const savedOrder = result.order || result;

      setOrderNumber(savedOrder.orderId || savedOrder.orderNumber || orderId);

      setCart([]);
      setOrderPlaced(true);
    } catch (error) {
      console.error("Order saving error:", error);
      alert(error.message || "Unable to place your order. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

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
            disabled={cart.length === 0 || isSaving}
          >
            {isSaving
              ? "Placing Order..."
              : `Place Order — Rs. ${total.toLocaleString("en-PK")}`}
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

          {/* MongoDB Coupon Section */}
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
                disabled={!!appliedCoupon || isApplyingCoupon}
              />

              {appliedCoupon ? (
                <button type="button" onClick={removeCoupon}>
                  Remove
                </button>
              ) : (
                <button
                  type="button"
                  onClick={applyCoupon}
                  disabled={isApplyingCoupon}
                >
                  {isApplyingCoupon ? "Checking..." : "Apply"}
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

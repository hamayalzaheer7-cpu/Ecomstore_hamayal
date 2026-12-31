import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

function OrderTracking() {
  const { orderId } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const customer = JSON.parse(
          localStorage.getItem("elan-customer-login") || "null",
        );

        const customerId = String(customer?.id || customer?._id || "");
        const customerEmail = String(customer?.email || "")
          .trim()
          .toLowerCase();

        if (!customerId && !customerEmail) {
          setError("Please login to view your order.");
          setLoading(false);
          return;
        }

        const token = localStorage.getItem("elan-customer-token");

        const response = await fetch("http://localhost:5000/api/orders", {
          headers: {
            ...(token && {
              Authorization: `Bearer ${token}`,
            }),
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load order details.");
        }

        const allOrders = Array.isArray(data)
          ? data
          : Array.isArray(data.orders)
            ? data.orders
            : Array.isArray(data.data)
              ? data.data
              : [];

        // Logged-in customer ke orders filter karo
        const customerOrders = allOrders.filter((item) => {
          const savedCustomerId = String(
            item.customerId || item.customer?.id || item.customer?._id || "",
          );

          const emails = [item.customerEmail, item.email, item.customer?.email]
            .filter(Boolean)
            .map((email) => String(email).trim().toLowerCase());

          return (
            (customerId && savedCustomerId === customerId) ||
            (customerEmail && emails.includes(customerEmail))
          );
        });

        // Requested order find karo
        const matchingOrder = customerOrders.find((item) => {
          const savedOrderId = String(
            item.orderId || item.orderNumber || item._id || item.id || "",
          );

          return savedOrderId === String(orderId);
        });

        setOrder(matchingOrder || null);
        setError("");
      } catch (err) {
        console.error("Order tracking error:", err);
        setError(
          err.message || "Unable to load order details. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  const steps = ["Pending", "Processing", "Shipped", "Delivered"];

  if (loading) {
    return (
      <section className="tracking-section">
        <h2>Loading Order...</h2>
        <p>Please wait while we fetch your order details.</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="tracking-section">
        <h2>Something Went Wrong</h2>
        <p>{error}</p>

        <Link to="/customer-dashboard/orders" className="continue-shopping">
          Back to My Orders
        </Link>
      </section>
    );
  }

  if (!order) {
    return (
      <section className="tracking-section">
        <h2>Order Not Found</h2>
        <p>We could not find this order in your account.</p>

        <Link to="/customer-dashboard/orders" className="continue-shopping">
          Back to My Orders
        </Link>
      </section>
    );
  }

  const currentStatus = order.status || order.orderStatus || "Pending";
  const normalizedStatus = currentStatus.toLowerCase();

  const currentStep = steps.findIndex(
    (step) => step.toLowerCase() === normalizedStatus,
  );

  const customerDetails = order.customer || {};
  const deliveryAddress = order.deliveryAddress || {};

  const orderNumber =
    order.orderId || order.orderNumber || order._id || order.id;

  const orderTotal = Number(
    order.total ?? order.totalAmount ?? order.grandTotal ?? 0,
  );

  const formatDate = (date) => {
    if (!date) return "Not available";

    const formattedDate = new Date(date.seconds ? date.seconds * 1000 : date);

    if (Number.isNaN(formattedDate.getTime())) {
      return "Not available";
    }

    return formattedDate.toLocaleDateString("en-PK");
  };

  return (
    <main>
      <section className="tracking-section">
        <div className="section-heading">
          <p>YOUR DELIVERY UPDATE</p>
          <h2>Track Your Order</h2>
        </div>

        <div className="tracking-card">
          <div className="tracking-header">
            <div>
              <p>ORDER ID</p>
              <h3>{orderNumber}</h3>
            </div>

            <span
              className={`order-status ${normalizedStatus.replace(
                /\s+/g,
                "-",
              )}`}
            >
              {currentStatus}
            </span>
          </div>

          <div className="tracking-info">
            <p>
              <strong>Order Date:</strong>{" "}
              {formatDate(order.orderDate || order.createdAt || order.date)}
            </p>

            <p>
              <strong>Payment:</strong>{" "}
              {order.paymentMethod || "Cash on Delivery"}
            </p>

            <p>
              <strong>Customer:</strong>{" "}
              {customerDetails.name || order.customerName || "Not available"}
            </p>

            <p>
              <strong>Email:</strong>{" "}
              {customerDetails.email ||
                order.customerEmail ||
                order.email ||
                "Not available"}
            </p>

            <p>
              <strong>Phone:</strong>{" "}
              {customerDetails.phone ||
                order.customerPhone ||
                order.phone ||
                "Not available"}
            </p>

            <p>
              <strong>Delivery Address:</strong>{" "}
              {customerDetails.address ||
                deliveryAddress.address ||
                "Not available"}
              {customerDetails.city || deliveryAddress.city
                ? `, ${customerDetails.city || deliveryAddress.city}`
                : ""}
            </p>
          </div>

          {normalizedStatus === "cancelled" ? (
            <div className="cancelled-message">
              <h3>Order Cancelled</h3>
              <p>This order has been cancelled.</p>
            </div>
          ) : (
            <div className="tracking-progress">
              <h3>Delivery Progress</h3>

              <div className="tracking-steps">
                {steps.map((step, index) => (
                  <div
                    className={`tracking-step ${
                      currentStep >= index ? "completed" : ""
                    }`}
                    key={step}
                  >
                    <div className="step-circle">
                      {currentStep >= index ? "✓" : index + 1}
                    </div>

                    <p>{step}</p>
                  </div>
                ))}
              </div>

              {currentStep === -1 && <p>Current status: {currentStatus}</p>}
            </div>
          )}

          <div className="tracking-total">
            <span>Order Total</span>
            <h3>Rs. {orderTotal.toLocaleString("en-PK")}</h3>
          </div>

          <Link to="/customer-dashboard/orders" className="continue-shopping">
            Back to My Orders
          </Link>
        </div>
      </section>
    </main>
  );
}

export default OrderTracking;

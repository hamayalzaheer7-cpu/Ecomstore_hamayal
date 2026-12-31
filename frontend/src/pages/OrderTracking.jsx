import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

function OrderTracking() {
  const { orderId } = useParams();

  // Logged-in customer
  let customer = null;

  try {
    customer = JSON.parse(
      localStorage.getItem("elan-customer-login") || "null",
    );
  } catch {
    customer = null;
  }

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOrder = async () => {
      if (!customer || (!customer.id && !customer.email)) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await fetch("http://localhost:5000/api/orders");

        if (!response.ok) {
          throw new Error("Unable to fetch orders.");
        }

        const data = await response.json();

        const allOrders = Array.isArray(data) ? data : data.orders || [];

        // Customer ke orders filter karo
        const customerOrders = allOrders.filter((item) => {
          const orderCustomerId = item.customerId || item.customer?.id || "";

          const orderEmail =
            item.customerEmail || item.customer?.email || item.email || "";

          const matchesCustomerId =
            customer.id && String(orderCustomerId) === String(customer.id);

          const matchesEmail =
            customer.email &&
            orderEmail.toLowerCase() === customer.email.toLowerCase();

          return matchesCustomerId || matchesEmail;
        });

        // Requested order find karo
        const matchingOrder = customerOrders.find((item) => {
          const savedOrderId = String(
            item.orderId || item._id || item.id || "",
          );

          return savedOrderId === String(orderId);
        });

        setOrder(matchingOrder || null);
      } catch (fetchError) {
        console.error("Order tracking error:", fetchError);
        setError("Unable to load order details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [orderId, customer?.id, customer?.email]);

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

  // Current order status
  const currentStatus = order.status || "Pending";
  const normalizedStatus = currentStatus.toLowerCase();

  const currentStep = steps.findIndex(
    (step) => step.toLowerCase() === normalizedStatus,
  );

  const customerDetails = order.customer || {};
  const deliveryAddress = order.deliveryAddress || {};

  const orderNumber = order.orderId || order._id || order.id;

  const orderTotal = Number(
    order.total || order.totalAmount || order.grandTotal || 0,
  );

  // Format order date
  const formatDate = (date) => {
    if (!date) return "Not available";

    const formattedDate = new Date(date);

    if (Number.isNaN(formattedDate.getTime())) {
      return date;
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
          {/* Order Header */}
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

          {/* Order Information */}
          <div className="tracking-info">
            <p>
              <strong>Order Date:</strong>{" "}
              {formatDate(order.orderDate || order.createdAt)}
            </p>

            <p>
              <strong>Payment:</strong>{" "}
              {order.paymentMethod || "Cash on Delivery"}
            </p>

            <p>
              <strong>Customer:</strong>{" "}
              {customerDetails.name ||
                order.customerName ||
                customer?.name ||
                "Not available"}
            </p>

            <p>
              <strong>Email:</strong>{" "}
              {customerDetails.email ||
                order.customerEmail ||
                order.email ||
                customer?.email ||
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

          {/* Cancelled Order */}
          {normalizedStatus === "cancelled" ? (
            <div className="cancelled-message">
              <h3>Order Cancelled</h3>
              <p>This order has been cancelled.</p>
            </div>
          ) : (
            /* Delivery Progress */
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

          {/* Order Total */}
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

import { useParams, Link } from "react-router-dom";

function OrderTracking() {
  const { orderId } = useParams();

  // Logged-in customer get karo
  const customer = JSON.parse(
    localStorage.getItem("elan-customer-login") || "null",
  );

  // All orders get karo
  const orders = JSON.parse(localStorage.getItem("elan-orders") || "[]");

  // Order ID match karo aur customer ownership verify karo
  const order = orders.find((item) => {
    const savedOrderId = String(item.orderId || item.id);

    const customerId = item.customerId ?? item.customer?.id;

    const customerEmail =
      item.customerEmail || item.email || item.customer?.email;

    const belongsToCustomer =
      customer &&
      ((customer.id && String(customerId) === String(customer.id)) ||
        (customer.email &&
          customerEmail?.toLowerCase() === customer.email.toLowerCase()));

    return savedOrderId === orderId && belongsToCustomer;
  });

  const steps = ["Pending", "Processing", "Shipped", "Delivered"];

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

  const orderNumber = order.orderId || order.id;

  const orderTotal = Number(order.total || order.totalAmount || 0);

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
              {order.orderDate || order.date || "Not available"}
            </p>

            <p>
              <strong>Payment:</strong>{" "}
              {order.paymentMethod || "Cash on Delivery"}
            </p>

            <p>
              <strong>Customer:</strong>{" "}
              {customerDetails.name || order.customerName || customer?.name}
            </p>

            <p>
              <strong>Email:</strong>{" "}
              {customerDetails.email ||
                order.customerEmail ||
                order.email ||
                customer?.email}
            </p>

            <p>
              <strong>Phone:</strong>{" "}
              {customerDetails.phone || order.customerPhone || "Not available"}
            </p>

            <p>
              <strong>Delivery Address:</strong>{" "}
              {customerDetails.address || "Not available"}
              {customerDetails.city ? `, ${customerDetails.city}` : ""}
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

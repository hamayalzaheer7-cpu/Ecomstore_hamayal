import { useParams, Link } from "react-router-dom";

function OrderTracking() {
  const { orderId } = useParams();

  const orders = JSON.parse(localStorage.getItem("elan-orders") || "[]");
  const order = orders.find((item) => String(item.orderId) === orderId);

  const steps = ["Pending", "Processing", "Shipped", "Delivered"];

  if (!order) {
    return (
      <section className="tracking-section">
        <h2>Order Not Found</h2>
        <p>We could not find this order.</p>
        <Link to="/my-orders" className="continue-shopping">
          Back to My Orders
        </Link>
      </section>
    );
  }

  const currentStatus = order.status || "Pending";
  const currentStep = steps.indexOf(currentStatus);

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
              <h3>{order.orderId}</h3>
            </div>

            <span className={`order-status ${currentStatus.toLowerCase()}`}>
              {currentStatus}
            </span>
          </div>

          <div className="tracking-info">
            <p>
              <strong>Order Date:</strong> {order.orderDate}
            </p>
            <p>
              <strong>Payment:</strong> {order.paymentMethod}
            </p>
            <p>
              <strong>Customer:</strong> {order.customer?.name}
            </p>
            <p>
              <strong>Delivery Address:</strong> {order.customer?.address},{" "}
              {order.customer?.city}
            </p>
          </div>

          {currentStatus.toLowerCase() === "cancelled" ? (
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
                    className={`tracking-step ${currentStep >= index ? "completed" : ""}`}
                    key={step}
                  >
                    <div className="step-circle">
                      {currentStep >= index ? "✓" : index + 1}
                    </div>
                    <p>{step}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="tracking-total">
            <span>Order Total</span>
            <h3>Rs. {(order.total || 0).toLocaleString("en-PK")}</h3>
          </div>

          <Link to="/my-orders" className="continue-shopping">
            Back to My Orders
          </Link>
        </div>
      </section>
    </main>
  );
}

export default OrderTracking;

import { useState } from "react";
import { Link } from "react-router-dom";

function MyOrders() {
  // Current logged-in customer
  const customer = JSON.parse(
    localStorage.getItem("elan-customer-login") || "{}",
  );

  // Sirf current customer ke orders filter karo
  const [orders] = useState(() => {
    const allOrders = JSON.parse(localStorage.getItem("elan-orders") || "[]");

    return allOrders.filter((order) => {
      const orderCustomerId = order.customerId ?? order.customer?.id;

      const orderEmail = (
        order.customerEmail ||
        order.email ||
        order.customer?.email ||
        ""
      ).toLowerCase();

      const currentEmail = (customer.email || "").toLowerCase();

      // ID match ya email match
      if (customer.id && orderCustomerId) {
        return String(customer.id) === String(orderCustomerId);
      }

      return currentEmail !== "" && orderEmail === currentEmail;
    });
  });

  return (
    <section className="my-orders-section">
      <div className="section-heading">
        <p>YOUR PURCHASE HISTORY</p>
        <h2>My Orders</h2>
      </div>

      {orders.length === 0 ? (
        <div className="empty-orders">
          <h3>No Orders Yet</h3>
          <p>Your placed orders will appear here.</p>
          <Link to="/new-arrivals" className="continue-shopping">
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {[...orders].reverse().map((order, index) => (
            <div className="order-card" key={order.orderId || index}>
              <div className="order-header">
                <div>
                  <p>ORDER ID</p>
                  <h3>{order.orderId}</h3>
                </div>

                <span
                  className={`order-status ${(order.status || "Pending").toLowerCase()}`}
                >
                  {order.status || "Pending"}
                </span>
              </div>

              <div className="order-details">
                <p>
                  <strong>Date:</strong> {order.orderDate}
                </p>
                <p>
                  <strong>Name:</strong> {order.customer?.name}
                </p>
                <p>
                  <strong>Phone:</strong> {order.customer?.phone}
                </p>
                <p>
                  <strong>Address:</strong> {order.customer?.address},{" "}
                  {order.customer?.city}
                </p>
                <p>
                  <strong>Payment:</strong> {order.paymentMethod}
                </p>
              </div>

              <div className="ordered-products">
                <h4>Products</h4>

                {(order.products || []).map((product, productIndex) => (
                  <div
                    className="ordered-product"
                    key={product.id || productIndex}
                  >
                    <img src={product.image} alt={product.name} />

                    <div>
                      <h4>{product.name}</h4>
                      <p>Quantity: {product.quantity}</p>
                    </div>

                    <strong>
                      Rs.{" "}
                      {(product.price * product.quantity).toLocaleString(
                        "en-PK",
                      )}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="order-total">
                <span>
                  Shipping: Rs. {(order.shipping || 0).toLocaleString("en-PK")}
                </span>
                <h3>Total: Rs. {(order.total || 0).toLocaleString("en-PK")}</h3>
              </div>

              <Link
                to={`/track-order/${encodeURIComponent(order.orderId)}`}
                className="track-order-btn"
              >
                Track Order
              </Link>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default MyOrders;

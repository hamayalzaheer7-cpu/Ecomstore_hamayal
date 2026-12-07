import { useState } from "react";

function MyOrders() {
  const [orders] = useState(() => {
    return JSON.parse(localStorage.getItem("elan-orders") || "[]");
  });

  return (
    <section className="my-orders-section" id="my-orders">
      <div className="section-heading">
        <p>YOUR PURCHASE HISTORY</p>
        <h2>My Orders</h2>
      </div>

      {orders.length === 0 ? (
        <div className="empty-orders">
          <h3>No Orders Yet</h3>
          <p>Your placed orders will appear here.</p>
        </div>
      ) : (
        <div className="orders-list">
          {[...orders].reverse().map((order) => (
            <div className="order-card" key={order.orderId}>
              <div className="order-header">
                <div>
                  <p>ORDER ID</p>
                  <h3>{order.orderId}</h3>
                </div>

                <span className={`order-status ${order.status.toLowerCase()}`}>
                  {order.status}
                </span>
              </div>

              <div className="order-details">
                <p>
                  <strong>Date:</strong> {order.orderDate}
                </p>
                <p>
                  <strong>Name:</strong> {order.customer.name}
                </p>
                <p>
                  <strong>Phone:</strong> {order.customer.phone}
                </p>
                <p>
                  <strong>Address:</strong> {order.customer.address},{" "}
                  {order.customer.city}
                </p>
                <p>
                  <strong>Payment:</strong> {order.paymentMethod}
                </p>
              </div>

              <div className="ordered-products">
                <h4>Products</h4>

                {order.products.map((product) => (
                  <div className="ordered-product" key={product.id}>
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
                  Shipping: Rs. {order.shipping.toLocaleString("en-PK")}
                </span>
                <h3>Total: Rs. {order.total.toLocaleString("en-PK")}</h3>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default MyOrders;

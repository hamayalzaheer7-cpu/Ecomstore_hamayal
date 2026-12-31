import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

function MyOrders() {
  const [customer] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("elan-customer-login") || "{}");
    } catch {
      return {};
    }
  });

  const [allOrders, setAllOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch current customer's orders from MongoDB API
  useEffect(() => {
    const fetchOrders = async () => {
      const customerId = customer.id || customer._id || customer.uid;

      const customerEmail = String(customer.email || "")
        .trim()
        .toLowerCase();

      if (!customerId && !customerEmail) {
        setLoading(false);
        setError("Please login to view your orders.");
        return;
      }

      try {
        const token = localStorage.getItem("elan-customer-token");

        const response = await fetch("http://localhost:5000/api/orders", {
          headers: {
            Authorization: token ? `Bearer ${token}` : "",
          },
        });

        if (!response.ok) {
          throw new Error("Unable to fetch orders.");
        }

        const result = await response.json();

        const ordersData = Array.isArray(result) ? result : result.orders || [];

        // Filter orders belonging to the logged-in customer
        const customerOrders = ordersData.filter((order) => {
          const orderCustomerId =
            order.customerId ||
            order.customer?.id ||
            order.customer?._id ||
            order.uid;

          const orderEmails = [
            order.customerEmail,
            order.email,
            order.customer?.email,
          ]
            .filter(Boolean)
            .map((email) => String(email).trim().toLowerCase());

          const idMatches =
            customerId &&
            orderCustomerId &&
            String(orderCustomerId) === String(customerId);

          const emailMatches =
            customerEmail && orderEmails.includes(customerEmail);

          return idMatches || emailMatches;
        });

        setAllOrders(customerOrders);
        setError("");
      } catch (err) {
        console.error("Orders fetch error:", err);
        setError("Unable to load your orders. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [customer]);

  // Sort orders: latest first and remove duplicates
  const orders = useMemo(() => {
    const uniqueOrders = new Map();

    allOrders.forEach((order) => {
      const uniqueId =
        order._id || order.id || order.orderId || order.orderNumber;

      if (uniqueId) {
        uniqueOrders.set(String(uniqueId), order);
      }
    });

    const sortedOrders = Array.from(uniqueOrders.values());

    sortedOrders.sort((a, b) => {
      const getTime = (order) => {
        const date = order.createdAt || order.orderDate || order.date;

        if (!date) return 0;

        return new Date(date).getTime() || 0;
      };

      return getTime(b) - getTime(a);
    });

    return sortedOrders;
  }, [allOrders]);

  // Date formatting
  const formatDate = (date) => {
    if (!date) return "N/A";

    const formattedDate = new Date(date);

    if (Number.isNaN(formattedDate.getTime())) {
      return "N/A";
    }

    return formattedDate.toLocaleDateString("en-PK");
  };

  return (
    <section className="my-orders-section">
      <div className="section-heading">
        <p>YOUR PURCHASE HISTORY</p>
        <h2>My Orders</h2>
      </div>

      {loading ? (
        <div className="empty-orders">
          <h3>Loading Orders...</h3>
          <p>Please wait while we fetch your orders.</p>
        </div>
      ) : error ? (
        <div className="empty-orders">
          <h3>Something Went Wrong</h3>
          <p>{error}</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="empty-orders">
          <h3>No Orders Yet</h3>
          <p>Your placed orders will appear here.</p>

          <Link to="/new-arrivals" className="continue-shopping">
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order, index) => (
            <div
              className="order-card"
              key={order._id || order.id || order.orderId || index}
            >
              <div className="order-header">
                <div>
                  <p>ORDER ID</p>
                  <h3>{order.orderId || order.orderNumber || order._id}</h3>
                </div>

                <span
                  className={`order-status ${(
                    order.status ||
                    order.orderStatus ||
                    "Pending"
                  )
                    .toLowerCase()
                    .replace(/\s+/g, "-")}`}
                >
                  {order.status || order.orderStatus || "Pending"}
                </span>
              </div>

              <div className="order-details">
                <p>
                  <strong>Date:</strong>{" "}
                  {formatDate(order.orderDate || order.createdAt || order.date)}
                </p>

                <p>
                  <strong>Name:</strong>{" "}
                  {order.customer?.name || order.customerName || "N/A"}
                </p>

                <p>
                  <strong>Phone:</strong>{" "}
                  {order.customer?.phone || order.phone || "N/A"}
                </p>

                <p>
                  <strong>Address:</strong>{" "}
                  {order.customer?.address ||
                    order.deliveryAddress?.address ||
                    "N/A"}
                  {order.customer?.city || order.deliveryAddress?.city
                    ? `, ${order.customer?.city || order.deliveryAddress?.city}`
                    : ""}
                </p>

                <p>
                  <strong>Payment:</strong>{" "}
                  {order.paymentMethod ||
                    order.payment?.method ||
                    "Cash on Delivery"}
                </p>
              </div>

              <div className="ordered-products">
                <h4>Products</h4>

                {(order.products || order.items || []).map(
                  (product, productIndex) => (
                    <div
                      className="ordered-product"
                      key={`${product.id || product.name}-${productIndex}`}
                    >
                      <img
                        src={product.image || "/placeholder.png"}
                        alt={product.name || "Product"}
                      />

                      <div>
                        <h4>{product.name || "Product"}</h4>

                        <p>Quantity: {product.quantity || 1}</p>

                        {product.selectedSize && (
                          <p>Size: {product.selectedSize}</p>
                        )}

                        {product.selectedColor && (
                          <p>Colour: {product.selectedColor}</p>
                        )}
                      </div>

                      <strong>
                        Rs.{" "}
                        {(
                          (Number(product.price) || 0) *
                          (Number(product.quantity) || 1)
                        ).toLocaleString("en-PK")}
                      </strong>
                    </div>
                  ),
                )}
              </div>

              <div className="order-total">
                <span>
                  Shipping: Rs.{" "}
                  {(Number(order.shipping) || 0).toLocaleString("en-PK")}
                </span>

                <h3>
                  Total: Rs.{" "}
                  {Number(
                    order.total ?? order.grandTotal ?? order.totalAmount ?? 0,
                  ).toLocaleString("en-PK")}
                </h3>
              </div>

              <Link
                to={`/track-order/${encodeURIComponent(
                  order.orderId || order.orderNumber || order._id,
                )}`}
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

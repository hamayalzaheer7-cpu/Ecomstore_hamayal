import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../Config/firebase";

function MyOrders() {
  const [customer] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("elan-customer-login") || "{}");
    } catch {
      return {};
    }
  });

  const [orderSources, setOrderSources] = useState({
    customerId: [],
    customerEmail: [],
    email: [],
    nestedCustomerId: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch current customer's orders from Firebase
  useEffect(() => {
    const customerId = customer.id;
    const customerEmail = String(customer.email || "")
      .trim()
      .toLowerCase();

    if (!customerId && !customerEmail) {
      setLoading(false);
      setError("Please login to view your orders.");
      return;
    }

    const unsubscribers = [];
    const ordersRef = collection(db, "orders");

    const listenToOrders = (sourceName, field, value) => {
      if (!value) return;

      const ordersQuery = query(ordersRef, where(field, "==", value));

      const unsubscribe = onSnapshot(
        ordersQuery,
        (snapshot) => {
          const fetchedOrders = snapshot.docs.map((document) => ({
            ...document.data(),
            firestoreId: document.id,
            orderId: document.data().orderId || document.id,
          }));

          setOrderSources((previous) => ({
            ...previous,
            [sourceName]: fetchedOrders,
          }));

          setLoading(false);
          setError("");
        },
        (err) => {
          console.error(`Orders fetch error (${field}):`, err);
          setError("Unable to load your orders. Please try again.");
          setLoading(false);
        },
      );

      unsubscribers.push(unsubscribe);
    };

    // Match all supported customer fields
    listenToOrders("customerId", "customerId", customerId);

    listenToOrders("customerEmail", "customerEmail", customerEmail);

    listenToOrders("email", "email", customerEmail);

    listenToOrders("nestedCustomerId", "customer.id", customerId);

    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, [customer.id, customer.email]);

  // Combine orders and remove duplicates
  const orders = useMemo(() => {
    const uniqueOrders = new Map();

    Object.values(orderSources)
      .flat()
      .forEach((order) => {
        uniqueOrders.set(order.firestoreId, order);
      });

    const allOrders = Array.from(uniqueOrders.values());

    // Latest orders first
    allOrders.sort((a, b) => {
      const getTime = (order) => {
        const date = order.createdAt || order.orderDate || order.date;

        if (!date) return 0;

        if (typeof date.toMillis === "function") {
          return date.toMillis();
        }

        if (date.seconds) {
          return date.seconds * 1000;
        }

        return new Date(date).getTime() || 0;
      };

      return getTime(b) - getTime(a);
    });

    return allOrders;
  }, [orderSources]);

  // Date formatting
  const formatDate = (date) => {
    if (!date) return "N/A";

    const formattedDate =
      typeof date.toDate === "function"
        ? date.toDate()
        : date.seconds
          ? new Date(date.seconds * 1000)
          : new Date(date);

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
              key={order.firestoreId || order.orderId || index}
            >
              <div className="order-header">
                <div>
                  <p>ORDER ID</p>
                  <h3>{order.orderId}</h3>
                </div>

                <span
                  className={`order-status ${(order.status || "Pending")
                    .toLowerCase()
                    .replace(/\s+/g, "-")}`}
                >
                  {order.status || "Pending"}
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
                  {order.paymentMethod || "Cash on Delivery"}
                </p>
              </div>

              <div className="ordered-products">
                <h4>Products</h4>

                {(order.products || []).map((product, productIndex) => (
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
                ))}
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

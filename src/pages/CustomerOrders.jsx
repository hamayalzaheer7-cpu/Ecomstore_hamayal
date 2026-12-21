import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, Package, Truck } from "lucide-react";

import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../Config/firebase";

function CustomerOrders() {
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

  // Fetch logged-in customer's orders from Firebase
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

    const ordersRef = collection(db, "orders");
    const unsubscribers = [];

    const listenToOrders = (sourceName, field, value) => {
      if (!value) return;

      const ordersQuery = query(ordersRef, where(field, "==", value));

      const unsubscribe = onSnapshot(
        ordersQuery,
        (snapshot) => {
          const fetchedOrders = snapshot.docs.map((document) => ({
            ...document.data(),
            firestoreId: document.id,
          }));

          setOrderSources((previous) => ({
            ...previous,
            [sourceName]: fetchedOrders,
          }));

          setLoading(false);
          setError("");
        },
        (err) => {
          console.error(`Customer orders error (${field}):`, err);
          setError("Unable to load your orders. Please try again.");
          setLoading(false);
        },
      );

      unsubscribers.push(unsubscribe);
    };

    // Check all supported customer fields
    listenToOrders("customerId", "customerId", customerId);

    listenToOrders("customerEmail", "customerEmail", customerEmail);

    listenToOrders("email", "email", customerEmail);

    listenToOrders("nestedCustomerId", "customer.id", customerId);

    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, [customer.id, customer.email]);

  // Combine orders and remove duplicates
  const customerOrders = useMemo(() => {
    const uniqueOrders = new Map();

    Object.values(orderSources)
      .flat()
      .forEach((order) => {
        uniqueOrders.set(order.firestoreId, order);
      });

    return Array.from(uniqueOrders.values()).sort((a, b) => {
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
  }, [orderSources]);

  // Format order date
  const formatDate = (order) => {
    const date = order.createdAt || order.orderDate || order.date;

    if (!date) return "Not available";

    const formattedDate =
      typeof date.toDate === "function"
        ? date.toDate()
        : date.seconds
          ? new Date(date.seconds * 1000)
          : new Date(date);

    if (Number.isNaN(formattedDate.getTime())) {
      return "Not available";
    }

    return formattedDate.toLocaleDateString("en-PK");
  };

  // Status CSS class
  const getStatusClass = (status) => {
    return (status || "Pending").toLowerCase().replace(/\s+/g, "-");
  };

  // Delivered orders count
  const deliveredOrders = customerOrders.filter(
    (order) => String(order.status || "").toLowerCase() === "delivered",
  ).length;

  return (
    <main className="admin-dashboard customer-orders-page">
      <div className="admin-dashboard-heading">
        <div>
          <p>ÉLAN STUDIO / MY ACCOUNT</p>
          <h1>My Orders</h1>
          <span>View and track your shopping orders.</span>
        </div>

        <ShoppingBag size={28} />
      </div>

      {/* Orders Summary */}
      <div className="customer-orders-summary">
        <div>
          <Package size={22} />
          <span>Total Orders</span>
          <h2>{loading ? "..." : customerOrders.length}</h2>
        </div>

        <div>
          <Truck size={22} />
          <span>Delivered Orders</span>
          <h2>{loading ? "..." : deliveredOrders}</h2>
        </div>
      </div>

      {/* Order History */}
      <section className="customer-orders-list">
        <h2>Order History</h2>

        {loading ? (
          <div className="customer-empty">
            <h3>Loading Orders...</h3>
            <p>Please wait while we fetch your orders.</p>
          </div>
        ) : error ? (
          <div className="customer-empty">
            <h3>Something Went Wrong</h3>
            <p>{error}</p>
          </div>
        ) : customerOrders.length === 0 ? (
          <div className="customer-empty">
            <ShoppingBag size={40} />
            <h3>No Orders Found</h3>
            <p>You haven't placed any orders yet.</p>

            <Link to="/new-arrivals">Start Shopping</Link>
          </div>
        ) : (
          customerOrders.map((order, index) => {
            const orderId = order.orderId || order.firestoreId;

            const products = order.products || order.items || [];

            const totalItems = products.reduce(
              (total, item) => total + Number(item.quantity || 1),
              0,
            );

            return (
              <div
                className="customer-order-card"
                key={order.firestoreId || index}
              >
                <div className="customer-order-top">
                  <div>
                    <span>ORDER ID</span>
                    <h3>#{orderId || "N/A"}</h3>
                  </div>

                  <span
                    className={`customer-order-status ${getStatusClass(
                      order.status,
                    )}`}
                  >
                    {order.status || "Pending"}
                  </span>
                </div>

                <div className="customer-order-details">
                  <p>
                    <strong>Order Date:</strong> {formatDate(order)}
                  </p>

                  <p>
                    <strong>Total Amount:</strong> Rs.{" "}
                    {Number(
                      order.total ?? order.totalAmount ?? order.grandTotal ?? 0,
                    ).toLocaleString("en-PK")}
                  </p>

                  <p>
                    <strong>Items:</strong> {totalItems} items
                  </p>
                </div>

                <div className="customer-order-actions">
                  <Link
                    to={`/track-order/${encodeURIComponent(orderId)}`}
                    className="customer-track-btn"
                  >
                    <Truck size={17} />
                    Track Order
                  </Link>
                </div>
              </div>
            );
          })
        )}
      </section>
    </main>
  );
}

export default CustomerOrders;

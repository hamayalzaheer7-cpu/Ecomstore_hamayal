import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingBag,
  Package,
  Truck,
  CalendarDays,
  ArrowRight,
  ReceiptText,
  Clock3,
} from "lucide-react";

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

    return formattedDate.toLocaleDateString("en-PK", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Status CSS class
  const getStatusClass = (status) => {
    return String(status || "Pending")
      .toLowerCase()
      .replace(/\s+/g, "-");
  };

  // Delivered orders count
  const deliveredOrders = customerOrders.filter(
    (order) => String(order.status || "").toLowerCase() === "delivered",
  ).length;

  // Total amount spent
  const totalSpent = customerOrders.reduce(
    (total, order) =>
      total + Number(order.total ?? order.totalAmount ?? order.grandTotal ?? 0),
    0,
  );

  return (
    <main className="customer-orders-page">
      {/* Page Heading */}
      <section className="customer-orders-banner">
        <div>
          <span className="customer-orders-eyebrow">YOUR SHOPPING HISTORY</span>

          <h1>My Orders</h1>

          <p>
            Keep track of your purchases and stay updated on your deliveries.
          </p>
        </div>

        <div className="customer-orders-banner-icon">
          <ReceiptText size={66} strokeWidth={1.1} />
        </div>
      </section>

      {/* Orders Summary */}
      <section className="customer-orders-summary">
        <div className="customer-order-summary-card">
          <div className="customer-summary-icon green">
            <Package size={22} />
          </div>

          <div>
            <span>Total Orders</span>
            <h2>{loading ? "..." : customerOrders.length}</h2>
          </div>
        </div>

        <div className="customer-order-summary-card">
          <div className="customer-summary-icon blue">
            <Truck size={22} />
          </div>

          <div>
            <span>Delivered Orders</span>
            <h2>{loading ? "..." : deliveredOrders}</h2>
          </div>
        </div>

        <div className="customer-order-summary-card">
          <div className="customer-summary-icon gold">
            <ShoppingBag size={22} />
          </div>

          <div>
            <span>Total Spent</span>
            <h2>
              {loading ? "..." : `Rs. ${totalSpent.toLocaleString("en-PK")}`}
            </h2>
          </div>
        </div>
      </section>

      {/* Order History */}
      <section className="customer-orders-history">
        <div className="customer-orders-history-heading">
          <div>
            <span>RECENT PURCHASES</span>
            <h2>Order History</h2>
          </div>

          <div className="customer-orders-count">
            {loading ? "Loading..." : `${customerOrders.length} Orders`}
          </div>
        </div>

        {loading ? (
          <div className="customer-orders-message">
            <div className="customer-orders-spinner"></div>
            <h3>Loading Your Orders</h3>
            <p>Please wait while we fetch your shopping history.</p>
          </div>
        ) : error ? (
          <div className="customer-orders-message">
            <div className="customer-orders-message-icon">
              <Package size={30} />
            </div>

            <h3>Something Went Wrong</h3>
            <p>{error}</p>
          </div>
        ) : customerOrders.length === 0 ? (
          <div className="customer-orders-message">
            <div className="customer-orders-message-icon">
              <ShoppingBag size={32} />
            </div>

            <h3>No Orders Found</h3>

            <p>
              You haven't placed any orders yet. Your purchases will appear here
              once you place your first order.
            </p>

            <Link to="/new-arrivals">
              Explore Collection
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="customer-orders-cards">
            {customerOrders.map((order, index) => {
              const orderId = order.orderId || order.firestoreId;

              const products = order.products || order.items || [];

              const totalItems = products.reduce(
                (total, item) => total + Number(item.quantity || 1),
                0,
              );

              const amount = Number(
                order.total ?? order.totalAmount ?? order.grandTotal ?? 0,
              );

              return (
                <article
                  className="customer-order-card"
                  key={order.firestoreId || index}
                >
                  <div className="customer-order-card-header">
                    <div className="customer-order-number">
                      <div className="customer-order-card-icon">
                        <ReceiptText size={21} />
                      </div>

                      <div>
                        <span>ORDER ID</span>
                        <h3>#{orderId || "N/A"}</h3>
                      </div>
                    </div>

                    <span
                      className={`customer-order-status ${getStatusClass(
                        order.status,
                      )}`}
                    >
                      {order.status || "Pending"}
                    </span>
                  </div>

                  <div className="customer-order-card-info">
                    <div>
                      <CalendarDays size={17} />
                      <span>
                        <small>Order Date</small>
                        <strong>{formatDate(order)}</strong>
                      </span>
                    </div>

                    <div>
                      <Package size={17} />
                      <span>
                        <small>Items</small>
                        <strong>{totalItems} Items</strong>
                      </span>
                    </div>

                    <div>
                      <ReceiptText size={17} />
                      <span>
                        <small>Total Amount</small>
                        <strong>Rs. {amount.toLocaleString("en-PK")}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="customer-order-card-footer">
                    <span>
                      <Clock3 size={14} />
                      Order information
                    </span>

                    <Link
                      to={`/track-order/${encodeURIComponent(orderId)}`}
                      className="customer-track-btn"
                    >
                      <Truck size={16} />
                      Track Order
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

export default CustomerOrders;

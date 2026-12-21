import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, Heart, Package, User, ArrowRight } from "lucide-react";

import { useCart } from "../Components/CartContext";
import { db } from "../Config/firebase";
import { collection, onSnapshot, query, where } from "firebase/firestore";

function CustomerDashboard() {
  const [customer] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("elan-customer-login") || "{}");
    } catch {
      return {};
    }
  });

  const { wishlist } = useCart();

  const [orderSources, setOrderSources] = useState({
    customerId: [],
    customerEmail: [],
    email: [],
    nestedCustomerId: [],
  });

  const [loading, setLoading] = useState(true);

  // Fetch only the logged-in customer's orders from Firebase
  useEffect(() => {
    const customerId = customer.id;
    const customerEmail = String(customer.email || "")
      .trim()
      .toLowerCase();

    if (!customerId && !customerEmail) {
      setLoading(false);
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
            id: document.id,
            ...document.data(),
          }));

          setOrderSources((previous) => ({
            ...previous,
            [sourceName]: fetchedOrders,
          }));

          setLoading(false);
        },
        (error) => {
          console.error(`Customer orders fetch error (${field}):`, error);
          setLoading(false);
        },
      );

      unsubscribers.push(unsubscribe);
    };

    // Support the customer ID and email fields used in orders
    listenToOrders("customerId", "customerId", customerId);

    listenToOrders("customerEmail", "customerEmail", customerEmail);

    listenToOrders("email", "email", customerEmail);

    listenToOrders("nestedCustomerId", "customer.id", customerId);

    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, [customer.id, customer.email]);

  // Combine matching orders without duplicates
  const customerOrders = useMemo(() => {
    const uniqueOrders = new Map();

    Object.values(orderSources)
      .flat()
      .forEach((order) => {
        uniqueOrders.set(order.id, order);
      });

    return Array.from(uniqueOrders.values());
  }, [orderSources]);

  // Convert Firestore dates and normal dates into timestamps
  const getOrderTime = (order) => {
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

  // Format order date
  const getOrderDate = (order) => {
    const date = order.createdAt || order.orderDate || order.date;

    if (!date) return "Recent Order";

    const dateValue =
      typeof date.toDate === "function"
        ? date.toDate()
        : date.seconds
          ? new Date(date.seconds * 1000)
          : new Date(date);

    if (Number.isNaN(dateValue.getTime())) {
      return "Recent Order";
    }

    return dateValue.toLocaleDateString("en-PK", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Delivered orders count
  const deliveredOrders = customerOrders.filter(
    (order) => String(order.status || "").toLowerCase() === "delivered",
  );

  // Latest 3 orders
  const recentOrders = [...customerOrders]
    .sort((a, b) => getOrderTime(b) - getOrderTime(a))
    .slice(0, 3);

  return (
    <main className="admin-dashboard customer-dashboard">
      <div className="admin-dashboard-heading">
        <div>
          <h1>My Dashboard</h1>
          <p>Welcome back, {customer.name || "Customer"}!</p>
        </div>
      </div>

      {/* Dashboard Statistics */}
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div className="admin-stat-icon">
            <ShoppingBag />
          </div>
          <div>
            <h3>Total Orders</h3>
            <h2>{loading ? "..." : customerOrders.length}</h2>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon">
            <Heart />
          </div>
          <div>
            <h3>Wishlist Items</h3>
            <h2>{wishlist.length}</h2>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon">
            <Package />
          </div>
          <div>
            <h3>Delivered Orders</h3>
            <h2>{loading ? "..." : deliveredOrders.length}</h2>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon">
            <User />
          </div>
          <div>
            <h3>My Account</h3>
            <h2>Active</h2>
          </div>
        </div>
      </div>

      {/* Welcome Section */}
      <div className="customer-welcome-card">
        <div>
          <h2>Hello, {customer.name || "Customer"}!</h2>
          <p>
            Manage your orders, explore your wishlist and keep your account
            details updated.
          </p>
        </div>

        <Link to="/new-arrivals">
          Explore Collection <ArrowRight size={18} />
        </Link>
      </div>

      {/* Recent Orders */}
      <section className="customer-recent-orders">
        <div className="customer-section-heading">
          <h2>Recent Orders</h2>
          <Link to="/customer-dashboard/orders">
            View All <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="customer-empty">
            <p>Loading your orders...</p>
          </div>
        ) : recentOrders.length > 0 ? (
          recentOrders.map((order) => (
            <div className="customer-order-row" key={order.id}>
              <div>
                <h4>Order #{order.orderId || order.id}</h4>
                <p>{getOrderDate(order)}</p>
              </div>

              <div>
                <span>{order.status || "Pending"}</span>
                <h4>
                  Rs.{" "}
                  {Number(
                    order.total ?? order.grandTotal ?? order.totalAmount ?? 0,
                  ).toLocaleString("en-PK")}
                </h4>
              </div>

              <Link
                to={`/track-order/${encodeURIComponent(
                  order.orderId || order.id,
                )}`}
              >
                Track Order
              </Link>
            </div>
          ))
        ) : (
          <div className="customer-empty">
            <ShoppingBag size={35} />
            <h3>No Orders Yet</h3>
            <p>Your recent orders will appear here.</p>
            <Link to="/new-arrivals">Start Shopping</Link>
          </div>
        )}
      </section>
    </main>
  );
}

export default CustomerDashboard;

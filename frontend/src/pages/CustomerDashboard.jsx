import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingBag,
  Heart,
  Package,
  UserRound,
  ArrowRight,
  Clock,
  CheckCircle2,
  Truck,
  ShoppingCart,
} from "lucide-react";

import { useCart } from "../Components/CartContext";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../Config/firebase";

function CustomerDashboard() {
  const [customer, setCustomer] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const { cart, wishlist } = useCart();

  useEffect(() => {
    const savedCustomer = localStorage.getItem("elan-customer-login");

    if (savedCustomer) {
      try {
        setCustomer(JSON.parse(savedCustomer));
      } catch (error) {
        console.error("Customer data error:", error);
      }
    }
  }, []);

  useEffect(() => {
    if (!customer) {
      setLoading(false);
      return;
    }

    const queries = [];

    if (customer.id) {
      queries.push(
        query(collection(db, "orders"), where("customerId", "==", customer.id)),
      );

      queries.push(
        query(
          collection(db, "orders"),
          where("customer.id", "==", customer.id),
        ),
      );
    }

    if (customer.email) {
      queries.push(
        query(
          collection(db, "orders"),
          where("customerEmail", "==", customer.email),
        ),
      );

      queries.push(
        query(collection(db, "orders"), where("email", "==", customer.email)),
      );
    }

    if (queries.length === 0) {
      setLoading(false);
      return;
    }

    const results = {};
    const unsubscribers = [];

    queries.forEach((ordersQuery, index) => {
      const unsubscribe = onSnapshot(
        ordersQuery,
        (snapshot) => {
          results[index] = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));

          const allOrders = Object.values(results).flat();

          const uniqueOrders = Array.from(
            new Map(allOrders.map((order) => [order.id, order])).values(),
          );

          uniqueOrders.sort((a, b) => {
            const dateA = a.createdAt?.toDate
              ? a.createdAt.toDate()
              : new Date(a.createdAt || 0);

            const dateB = b.createdAt?.toDate
              ? b.createdAt.toDate()
              : new Date(b.createdAt || 0);

            return dateB - dateA;
          });

          setOrders(uniqueOrders);
          setLoading(false);
        },
        (error) => {
          console.error("Orders loading error:", error);
          setLoading(false);
        },
      );

      unsubscribers.push(unsubscribe);
    });

    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, [customer]);

  const deliveredOrders = useMemo(() => {
    return orders.filter(
      (order) => String(order.status || "").toLowerCase() === "delivered",
    ).length;
  }, [orders]);

  const recentOrders = orders.slice(0, 3);

  const getOrderDate = (date) => {
    if (!date) return "Date unavailable";

    const orderDate = date?.toDate ? date.toDate() : new Date(date);

    if (Number.isNaN(orderDate.getTime())) {
      return "Date unavailable";
    }

    return orderDate.toLocaleDateString("en-PK", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getOrderTotal = (order) => {
    return Number(order.totalAmount ?? order.total ?? order.grandTotal ?? 0);
  };

  const getStatusClass = (status) => {
    const value = String(status || "Pending").toLowerCase();

    if (value === "delivered") return "delivered";
    if (value === "cancelled") return "cancelled";
    if (value === "shipped" || value === "dispatched") return "shipped";
    if (value === "processing") return "processing";

    return "pending";
  };

  const firstName = customer?.name
    ? customer.name.trim().split(" ")[0]
    : "there";

  const stats = [
    {
      title: "Total Orders",
      value: orders.length,
      icon: ShoppingBag,
      color: "green",
      link: "/customer-dashboard/orders",
    },
    {
      title: "Delivered",
      value: deliveredOrders,
      icon: CheckCircle2,
      color: "blue",
      link: "/customer-dashboard/orders",
    },
    {
      title: "Wishlist Items",
      value: wishlist?.length || 0,
      icon: Heart,
      color: "pink",
      link: "/customer-dashboard/wishlist",
    },
    {
      title: "Cart Items",
      value:
        cart?.reduce((total, item) => total + Number(item.quantity || 1), 0) ||
        0,
      icon: ShoppingCart,
      color: "orange",
      link: "/cart",
    },
  ];

  return (
    <div className="customer-dashboard-page">
      {/* Welcome Section */}
      <section className="customer-dashboard-welcome">
        <div>
          <span className="customer-dashboard-eyebrow">
            YOUR PERSONAL SPACE
          </span>

          <h1>Welcome back, {firstName}!</h1>

          <p>
            Manage your orders, explore your wishlist and keep track of your
            shopping journey.
          </p>

          <Link to="/new-arrivals" className="customer-dashboard-shop-btn">
            Explore Collection
            <ArrowRight size={17} />
          </Link>
        </div>

        <div className="customer-welcome-icon">
          <ShoppingBag size={76} strokeWidth={1} />
        </div>
      </section>

      {/* Dashboard Statistics */}
      <section className="customer-dashboard-stats">
        <div className="customer-section-heading">
          <div>
            <span>OVERVIEW</span>
            <h2>Your Activity</h2>
          </div>
        </div>

        <div className="customer-stats-grid">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <Link
                to={stat.link}
                className="customer-stat-card"
                key={stat.title}
              >
                <div className={`customer-stat-icon ${stat.color}`}>
                  <Icon size={22} />
                </div>

                <div className="customer-stat-info">
                  <p>{stat.title}</p>
                  <h3>{stat.value}</h3>
                </div>

                <ArrowRight size={17} className="customer-stat-arrow" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Orders */}
      <section className="customer-recent-orders">
        <div className="customer-section-heading customer-orders-heading">
          <div>
            <span>YOUR PURCHASES</span>
            <h2>Recent Orders</h2>
          </div>

          <Link to="/customer-dashboard/orders">
            View All Orders
            <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="customer-dashboard-empty">
            <div className="customer-loading-spinner"></div>
            <p>Loading your orders...</p>
          </div>
        ) : recentOrders.length > 0 ? (
          <div className="customer-recent-orders-list">
            {recentOrders.map((order) => (
              <div className="customer-recent-order" key={order.id}>
                <div className="customer-order-icon">
                  <Package size={23} />
                </div>

                <div className="customer-order-main">
                  <h3>Order #{order.orderNumber || order.id.slice(0, 8)}</h3>

                  <p>
                    <Clock size={14} />
                    {getOrderDate(order.createdAt)}
                  </p>
                </div>

                <div className="customer-order-total">
                  <span>Order Total</span>
                  <strong>
                    Rs. {getOrderTotal(order).toLocaleString("en-PK")}
                  </strong>
                </div>

                <span
                  className={`customer-order-status ${getStatusClass(
                    order.status,
                  )}`}
                >
                  {order.status || "Pending"}
                </span>

                <Link
                  to={`/track-order/${order.orderNumber || order.id}`}
                  className="customer-order-view"
                  title="Track Order"
                >
                  <ArrowRight size={18} />
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="customer-dashboard-empty">
            <div className="customer-empty-icon">
              <ShoppingBag size={30} />
            </div>

            <h3>No orders yet</h3>

            <p>
              Your shopping journey starts here. Explore our latest collection
              and find something you love.
            </p>

            <Link to="/new-arrivals">
              Start Shopping
              <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </section>

      {/* Quick Links */}
      <section className="customer-quick-links">
        <div className="customer-section-heading">
          <div>
            <span>SHORTCUTS</span>
            <h2>Quick Access</h2>
          </div>
        </div>

        <div className="customer-quick-links-grid">
          <Link to="/customer-dashboard/profile">
            <div className="customer-quick-icon">
              <UserRound size={22} />
            </div>
            <div>
              <h3>My Profile</h3>
              <p>Manage your personal details</p>
            </div>
            <ArrowRight size={18} />
          </Link>

          <Link to="/customer-dashboard/wishlist">
            <div className="customer-quick-icon">
              <Heart size={22} />
            </div>
            <div>
              <h3>My Wishlist</h3>
              <p>View your saved products</p>
            </div>
            <ArrowRight size={18} />
          </Link>

          <Link to="/customer-dashboard/orders">
            <div className="customer-quick-icon">
              <Truck size={22} />
            </div>
            <div>
              <h3>My Orders</h3>
              <p>Check your order history</p>
            </div>
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}

export default CustomerDashboard;

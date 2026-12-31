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

function CustomerDashboard() {
  const [customer, setCustomer] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const { cart, wishlist } = useCart();

  // Get logged-in customer
  useEffect(() => {
    const savedCustomer = localStorage.getItem("elan-customer-login");

    if (savedCustomer) {
      try {
        setCustomer(JSON.parse(savedCustomer));
      } catch (error) {
        console.error("Customer data error:", error);
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, []);

  // Fetch customer orders from MongoDB API
  useEffect(() => {
    if (!customer) {
      setLoading(false);
      return;
    }

    const fetchOrders = async () => {
      const customerId = String(customer.id || customer._id || "");
      const customerEmail = String(customer.email || "")
        .trim()
        .toLowerCase();

      if (!customerId && !customerEmail) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        const token = localStorage.getItem("elan-customer-token");

        const response = await fetch("http://localhost:5000/api/orders", {
          headers: {
            ...(token && {
              Authorization: `Bearer ${token}`,
            }),
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load orders.");
        }

        const allOrders = Array.isArray(data)
          ? data
          : Array.isArray(data.orders)
            ? data.orders
            : Array.isArray(data.data)
              ? data.data
              : [];

        // Filter orders belonging to logged-in customer
        const customerOrders = allOrders.filter((order) => {
          const orderCustomerId = String(
            order.customerId || order.customer?.id || order.customer?._id || "",
          );

          const orderEmails = [
            order.customerEmail,
            order.email,
            order.customer?.email,
          ]
            .filter(Boolean)
            .map((email) => String(email).trim().toLowerCase());

          const idMatches = customerId && orderCustomerId === customerId;

          const emailMatches =
            customerEmail && orderEmails.includes(customerEmail);

          return idMatches || emailMatches;
        });

        // Remove duplicate orders
        const uniqueOrders = Array.from(
          new Map(
            customerOrders.map((order) => [
              String(
                order._id || order.id || order.orderId || order.orderNumber,
              ),
              {
                ...order,
                id: String(
                  order._id || order.id || order.orderId || order.orderNumber,
                ),
              },
            ]),
          ).values(),
        );

        // Sort newest orders first
        uniqueOrders.sort((a, b) => {
          const getTime = (order) => {
            const date = order.createdAt || order.orderDate || order.date;

            if (!date) return 0;

            if (date.seconds) {
              return date.seconds * 1000;
            }

            return new Date(date).getTime() || 0;
          };

          return getTime(b) - getTime(a);
        });

        setOrders(uniqueOrders);
      } catch (error) {
        console.error("Orders loading error:", error);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [customer]);

  // Delivered orders count
  const deliveredOrders = useMemo(() => {
    return orders.filter(
      (order) =>
        String(order.status || order.orderStatus || "").toLowerCase() ===
        "delivered",
    ).length;
  }, [orders]);

  // Latest 3 orders
  const recentOrders = orders.slice(0, 3);

  // Format order date
  const getOrderDate = (date) => {
    if (!date) return "Date unavailable";

    const orderDate = date.seconds
      ? new Date(date.seconds * 1000)
      : new Date(date);

    if (Number.isNaN(orderDate.getTime())) {
      return "Date unavailable";
    }

    return orderDate.toLocaleDateString("en-PK", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Get order total
  const getOrderTotal = (order) => {
    return Number(order.totalAmount ?? order.total ?? order.grandTotal ?? 0);
  };

  // Status CSS class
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
      value: loading ? "..." : orders.length,
      icon: ShoppingBag,
      color: "green",
      link: "/customer-dashboard/orders",
    },
    {
      title: "Delivered",
      value: loading ? "..." : deliveredOrders,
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
            {recentOrders.map((order) => {
              const orderId =
                order.orderNumber || order.orderId || order._id || order.id;

              const status = order.status || order.orderStatus || "Pending";

              return (
                <div className="customer-recent-order" key={order.id}>
                  <div className="customer-order-icon">
                    <Package size={23} />
                  </div>

                  <div className="customer-order-main">
                    <h3>Order #{orderId}</h3>

                    <p>
                      <Clock size={14} />
                      {getOrderDate(
                        order.createdAt || order.orderDate || order.date,
                      )}
                    </p>
                  </div>

                  <div className="customer-order-total">
                    <span>Order Total</span>
                    <strong>
                      Rs. {getOrderTotal(order).toLocaleString("en-PK")}
                    </strong>
                  </div>

                  <span
                    className={`customer-order-status ${getStatusClass(status)}`}
                  >
                    {status}
                  </span>

                  <Link
                    to={`/track-order/${encodeURIComponent(orderId)}`}
                    className="customer-order-view"
                    title="Track Order"
                  >
                    <ArrowRight size={18} />
                  </Link>
                </div>
              );
            })}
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

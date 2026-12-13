import { Link } from "react-router-dom";
import { ShoppingBag, Heart, Package, User, ArrowRight } from "lucide-react";
import { useCart } from "../Components/CartContext";

function CustomerDashboard() {
  const customer = JSON.parse(
    localStorage.getItem("elan-customer-login") || "{}",
  );

  const allOrders = JSON.parse(localStorage.getItem("elan-orders") || "[]");

  // Actual wishlist CartContext se get karo
  const { wishlist } = useCart();

  // Current customer ke orders filter karo
  const customerOrders = allOrders.filter(
    (order) =>
      String(order.customerId ?? order.customer?.id) === String(customer.id) ||
      String(
        order.customerEmail || order.email || order.customer?.email || "",
      ).toLowerCase() === String(customer.email || "").toLowerCase(),
  );

  // Delivered orders count
  const deliveredOrders = customerOrders.filter(
    (order) => order.status?.toLowerCase() === "delivered",
  );

  // Latest 3 orders
  const recentOrders = [...customerOrders]
    .sort(
      (a, b) =>
        new Date(b.orderDate || b.date || 0) -
        new Date(a.orderDate || a.date || 0),
    )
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
            <h2>{customerOrders.length}</h2>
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
            <h2>{deliveredOrders.length}</h2>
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

        {recentOrders.length > 0 ? (
          recentOrders.map((order) => (
            <div className="customer-order-row" key={order.id || order.orderId}>
              <div>
                <h4>Order #{order.orderId || order.id}</h4>
                <p>{order.orderDate || order.date || "Recent Order"}</p>
              </div>

              <div>
                <span>{order.status || "Pending"}</span>
                <h4>Rs. {Number(order.total || 0).toLocaleString()}</h4>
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

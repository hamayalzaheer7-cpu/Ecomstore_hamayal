import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Clock,
  TrendingUp,
  Image,
  Tag,
} from "lucide-react";
import { Link } from "react-router-dom";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../Config/firebase";

function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch products and orders from Firebase
  useEffect(() => {
    const unsubscribeProducts = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        setProducts(
          snapshot.docs.map((document) => ({
            id: document.id,
            ...document.data(),
          })),
        );
        setLoading(false);
      },
      (error) => {
        console.error("Products fetch error:", error);
        setLoading(false);
      },
    );

    const unsubscribeOrders = onSnapshot(
      collection(db, "orders"),
      (snapshot) => {
        setOrders(
          snapshot.docs.map((document) => ({
            id: document.id,
            ...document.data(),
          })),
        );
      },
      (error) => {
        console.error("Orders fetch error:", error);
      },
    );

    return () => {
      unsubscribeProducts();
      unsubscribeOrders();
    };
  }, []);

  // Pending orders
  const pendingOrders = orders.filter(
    (order) => (order.status || "Pending").toLowerCase() === "pending",
  ).length;

  // Total sales excluding cancelled orders
  const totalSales = orders
    .filter((order) => (order.status || "").toLowerCase() !== "cancelled")
    .reduce(
      (total, order) =>
        total +
        Number(
          order.total ??
            order.grandTotal ??
            order.totalAmount ??
            order.amount ??
            0,
        ),
      0,
    );

  return (
    <main className="admin-dashboard-content">
      <section className="admin-welcome">
        <div>
          <p>ÉLAN STUDIO / ADMINISTRATION</p>
          <h1>Manage Your Store</h1>
          <span>
            Manage your products, monitor orders and keep your store updated.
          </span>
        </div>

        <div className="admin-welcome-icon">
          <LayoutDashboard size={42} />
        </div>
      </section>

      {/* STATISTICS */}
      <section className="admin-stats">
        <div className="admin-stat-card">
          <div className="admin-stat-icon">
            <Package />
          </div>
          <p>Total Products</p>
          <h2>{loading ? "..." : products.length}</h2>
          <span>Products in your store</span>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon">
            <ShoppingBag />
          </div>
          <p>Total Orders</p>
          <h2>{loading ? "..." : orders.length}</h2>
          <span>Orders received</span>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon">
            <Clock />
          </div>
          <p>Pending Orders</p>
          <h2>{loading ? "..." : pendingOrders}</h2>
          <span>Orders waiting for action</span>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon">
            <TrendingUp />
          </div>
          <p>Total Sales</p>
          <h2>
            {loading ? "..." : `Rs. ${totalSales.toLocaleString("en-PK")}`}
          </h2>
          <span>Excluding cancelled orders</span>
        </div>
      </section>

      {/* QUICK ACTIONS */}
      <section className="admin-quick-section">
        <div className="admin-section-heading">
          <div>
            <p>STORE MANAGEMENT</p>
            <h2>Quick Actions</h2>
          </div>
        </div>

        <div className="admin-quick-grid">
          <Link to="/admin/products" className="admin-quick-card">
            <Package size={25} />
            <h3>Manage Products</h3>
            <p>Add new products, edit details or remove products.</p>
            <span>Open Products →</span>
          </Link>

          <Link to="/admin/homepage" className="admin-quick-card">
            <Image size={25} />
            <h3>Edit Homepage</h3>
            <p>Update homepage text, banners, images and sections.</p>
            <span>Open Homepage Editor →</span>
          </Link>

          <Link to="/admin/orders" className="admin-quick-card">
            <ShoppingBag size={25} />
            <h3>Manage Orders</h3>
            <p>View customer orders and update delivery status.</p>
            <span>Open Orders →</span>
          </Link>

          <Link to="/admin/discounts" className="admin-quick-card">
            <Tag size={25} />
            <h3>Discounts</h3>
            <p>Create discount codes and promotional offers.</p>
            <span>Open Discounts →</span>
          </Link>
        </div>
      </section>

      {/* RECENT ORDERS */}
      <section className="admin-recent-section">
        <div className="admin-section-heading">
          <div>
            <p>RECENT ACTIVITY</p>
            <h2>Recent Orders</h2>
          </div>

          <Link to="/admin/orders" className="admin-store-link">
            View All Orders →
          </Link>
        </div>

        {loading ? (
          <div className="admin-empty-state">
            <p>Loading orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="admin-empty-state">
            <ShoppingBag size={30} />
            <h3>No orders yet</h3>
            <p>Customer orders will appear here.</p>
          </div>
        ) : (
          <div className="admin-recent-table">
            <div className="admin-table-row admin-table-header">
              <span>Order ID</span>
              <span>Customer</span>
              <span>Total</span>
              <span>Status</span>
            </div>

            {[...orders]
              .reverse()
              .slice(0, 5)
              .map((order, index) => (
                <div
                  className="admin-table-row"
                  key={order.orderId || order.id || index}
                >
                  <span>#{order.orderId || order.id || "N/A"}</span>

                  <span>
                    {order.customer?.name || order.customerName || "Customer"}
                  </span>

                  <span>
                    Rs.{" "}
                    {Number(
                      order.total ??
                        order.grandTotal ??
                        order.totalAmount ??
                        order.amount ??
                        0,
                    ).toLocaleString("en-PK")}
                  </span>

                  <span className="admin-order-status">
                    {order.status || "Pending"}
                  </span>
                </div>
              ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminDashboard;

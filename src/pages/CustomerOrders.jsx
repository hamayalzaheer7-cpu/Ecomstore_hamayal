import { Link } from "react-router-dom";
import { ShoppingBag, Package, Truck } from "lucide-react";

function CustomerOrders() {
  const customer = JSON.parse(
    localStorage.getItem("elan-customer-login") || "{}",
  );

  const allOrders = JSON.parse(localStorage.getItem("elan-orders") || "[]");

  // Current customer ke orders filter karo
  const customerOrders = allOrders.filter((order) => {
    const orderCustomerId = order.customerId ?? order.customer?.id;

    const orderEmail =
      order.customerEmail || order.email || order.customer?.email;

    return (
      (customer.id && String(orderCustomerId) === String(customer.id)) ||
      (customer.email &&
        orderEmail?.toLowerCase() === customer.email.toLowerCase())
    );
  });

  // Status ki CSS class
  const getStatusClass = (status) => {
    return (status || "Pending").toLowerCase().replace(/\s+/g, "-");
  };

  // Delivered orders count
  const deliveredOrders = customerOrders.filter(
    (order) => order.status?.toLowerCase() === "delivered",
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
          <h2>{customerOrders.length}</h2>
        </div>

        <div>
          <Truck size={22} />
          <span>Delivered Orders</span>
          <h2>{deliveredOrders}</h2>
        </div>
      </div>

      {/* Order History */}
      <section className="customer-orders-list">
        <h2>Order History</h2>

        {customerOrders.length === 0 ? (
          <div className="customer-empty">
            <ShoppingBag size={40} />
            <h3>No Orders Found</h3>
            <p>You haven't placed any orders yet.</p>

            <Link to="/new-arrivals">Start Shopping</Link>
          </div>
        ) : (
          customerOrders
            .slice()
            .reverse()
            .map((order, index) => {
              const orderId = order.id || order.orderId;

              const products = order.products || order.items || [];

              const totalItems = products.reduce(
                (total, item) => total + Number(item.quantity || 1),
                0,
              );

              return (
                <div className="customer-order-card" key={orderId || index}>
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
                      <strong>Order Date:</strong>{" "}
                      {order.date || order.orderDate || "Not available"}
                    </p>

                    <p>
                      <strong>Total Amount:</strong> Rs.{" "}
                      {Number(
                        order.total || order.totalAmount || 0,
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

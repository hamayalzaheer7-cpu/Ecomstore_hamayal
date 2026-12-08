import { useState } from "react";
import { Search, ShoppingBag, Eye, X } from "lucide-react";

function AdminOrders() {
  const [orders, setOrders] = useState(() => {
    return JSON.parse(localStorage.getItem("elan-orders") || "[]");
  });

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState(null);

  const statuses = [
    "Pending",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
  ];

  const updateStatus = (orderId, newStatus) => {
    const updatedOrders = orders.map((order) =>
      String(order.orderId) === String(orderId)
        ? { ...order, status: newStatus }
        : order,
    );

    setOrders(updatedOrders);
    localStorage.setItem("elan-orders", JSON.stringify(updatedOrders));

    if (selectedOrder) {
      setSelectedOrder({ ...selectedOrder, status: newStatus });
    }
  };

  const filteredOrders = [...orders].reverse().filter((order) => {
    const customerName = order.customer?.name || "";
    const orderId = String(order.orderId || "");

    const matchesSearch =
      customerName.toLowerCase().includes(search.toLowerCase()) ||
      orderId.toLowerCase().includes(search.toLowerCase());

    const orderStatus = order.status || "Pending";
    const matchesFilter = filter === "All" || orderStatus === filter;

    return matchesSearch && matchesFilter;
  });

  const formatPrice = (price) => Number(price || 0).toLocaleString("en-PK");

  // Calculate subtotal for older orders
  const getSubtotal = (order) => {
    if (order.subtotal !== undefined) return order.subtotal;

    return (
      order.products?.reduce(
        (sum, product) =>
          sum + Number(product.price || 0) * Number(product.quantity || 1),
        0,
      ) || 0
    );
  };

  return (
    <main className="admin-orders-page">
      <div className="admin-orders-heading">
        <div>
          <p>ÉLAN STUDIO / MANAGEMENT</p>
          <h1>Order Management</h1>
          <span>View customer orders and manage delivery status.</span>
        </div>

        <div className="admin-orders-count">
          <ShoppingBag size={22} />
          <div>
            <strong>{orders.length}</strong>
            <span>Total Orders</span>
          </div>
        </div>
      </div>

      <section className="admin-orders-summary">
        <div>
          <span>Total Orders</span>
          <h2>{orders.length}</h2>
        </div>

        <div>
          <span>Pending</span>
          <h2>
            {
              orders.filter(
                (order) => (order.status || "Pending") === "Pending",
              ).length
            }
          </h2>
        </div>

        <div>
          <span>Processing</span>
          <h2>
            {orders.filter((order) => order.status === "Processing").length}
          </h2>
        </div>

        <div>
          <span>Delivered</span>
          <h2>
            {orders.filter((order) => order.status === "Delivered").length}
          </h2>
        </div>
      </section>

      <section className="admin-orders-container">
        <div className="admin-orders-toolbar">
          <div className="admin-orders-search">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search order ID or customer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="All">All Orders</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="admin-orders-empty">
            <ShoppingBag size={35} />
            <h3>No orders found</h3>
            <p>Try changing your search or status filter.</p>
          </div>
        ) : (
          <div className="admin-orders-table-wrapper">
            <table className="admin-orders-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order, index) => (
                  <tr key={order.orderId || index}>
                    <td>#{order.orderId || "N/A"}</td>
                    <td>{order.customer?.name || "Customer"}</td>
                    <td>{order.orderDate || "N/A"}</td>
                    <td>Rs. {formatPrice(order.total)}</td>

                    <td>
                      <select
                        className="admin-order-status-select"
                        value={order.status || "Pending"}
                        onChange={(e) =>
                          updateStatus(order.orderId, e.target.value)
                        }
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td>
                      <button
                        className="admin-order-view-btn"
                        onClick={() => setSelectedOrder(order)}
                      >
                        <Eye size={16} /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedOrder && (
        <div
          className="admin-order-modal-overlay"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="admin-order-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-order-modal-heading">
              <div>
                <p>ORDER DETAILS</p>
                <h2>#{selectedOrder.orderId}</h2>
              </div>

              <button onClick={() => setSelectedOrder(null)}>
                <X size={22} />
              </button>
            </div>

            <div className="admin-order-detail-section">
              <h3>Customer Information</h3>
              <p>
                <strong>Name:</strong> {selectedOrder.customer?.name || "N/A"}
              </p>
              <p>
                <strong>Phone:</strong> {selectedOrder.customer?.phone || "N/A"}
              </p>
              <p>
                <strong>Address:</strong>{" "}
                {selectedOrder.customer?.address || "N/A"}
              </p>
              <p>
                <strong>City:</strong> {selectedOrder.customer?.city || "N/A"}
              </p>
            </div>

            <div className="admin-order-detail-section">
              <h3>Products</h3>

              {selectedOrder.products?.length ? (
                selectedOrder.products.map((product, index) => (
                  <div
                    className="admin-order-product"
                    key={product.id || index}
                  >
                    <img src={product.image} alt={product.name} />

                    <div>
                      <strong>{product.name}</strong>
                      <p>Quantity: {product.quantity}</p>
                      <p>Rs. {formatPrice(product.price)}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p>No product details available.</p>
              )}
            </div>

            <div className="admin-order-detail-section">
              <h3>Payment & Delivery</h3>

              <p>
                <strong>Payment:</strong> {selectedOrder.paymentMethod || "N/A"}
              </p>

              <p>
                <strong>Subtotal:</strong> Rs.{" "}
                {formatPrice(getSubtotal(selectedOrder))}
              </p>

              <p>
                <strong>Coupon Code:</strong>{" "}
                {selectedOrder.discountCode || "No coupon applied"}
              </p>

              <p>
                <strong>Discount:</strong> Rs.{" "}
                {formatPrice(selectedOrder.discountAmount)}
              </p>

              <p>
                <strong>Shipping:</strong> Rs.{" "}
                {formatPrice(selectedOrder.shipping)}
              </p>

              <p>
                <strong>Total:</strong> Rs. {formatPrice(selectedOrder.total)}
              </p>

              <label>Update Order Status</label>
              <select
                value={selectedOrder.status || "Pending"}
                onChange={(e) =>
                  updateStatus(selectedOrder.orderId, e.target.value)
                }
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <button
              className="admin-order-close-btn"
              onClick={() => setSelectedOrder(null)}
            >
              Close Details
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

export default AdminOrders;

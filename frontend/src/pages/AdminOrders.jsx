import { useState, useEffect } from "react";
import { Search, ShoppingBag, Eye, X, Check } from "lucide-react";

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingOrder, setUpdatingOrder] = useState("");

  const statuses = [
    "Pending",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
  ];

  const statusColors = {
    Pending: {
      background: "#fff4df",
      color: "#b7791f",
      border: "#f3d69b",
    },
    Processing: {
      background: "#e9efff",
      color: "#4c65ae",
      border: "#cbd7fa",
    },
    Shipped: {
      background: "#e8f4f4",
      color: "#347d80",
      border: "#c3e3e2",
    },
    Delivered: {
      background: "#e6f2e8",
      color: "#3d7950",
      border: "#c5dfca",
    },
    Cancelled: {
      background: "#fff0ed",
      color: "#bb554b",
      border: "#f3ccc5",
    },
  };

  // Fetch orders from MongoDB API
  useEffect(() => {
    let active = true;

    const fetchOrders = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/orders");

        if (!response.ok) {
          throw new Error("Unable to fetch orders.");
        }

        const data = await response.json();

        if (!active) return;

        const ordersData = Array.isArray(data) ? data : [];

        ordersData.sort((a, b) => {
          const dateA = new Date(a.createdAt || a.orderDate || 0).getTime();

          const dateB = new Date(b.createdAt || b.orderDate || 0).getTime();

          return dateB - dateA;
        });

        setOrders(ordersData);
        setError("");
      } catch (fetchError) {
        console.error("Orders fetching error:", fetchError);

        if (active) {
          setError("Unable to load orders from MongoDB.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchOrders();

    return () => {
      active = false;
    };
  }, []);

  // Update order status in MongoDB
  const updateStatus = async (order, newStatus) => {
    const documentId = order._id || order.id;

    if (!documentId || updatingOrder) return;

    if ((order.status || "Pending") === newStatus) return;

    try {
      setUpdatingOrder(String(documentId));

      const response = await fetch(
        `http://localhost:5000/api/orders/${documentId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: newStatus,
            orderStatus: newStatus,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update order.");
      }

      const updatedOrder = data.order || {
        ...order,
        status: newStatus,
        orderStatus: newStatus,
      };

      setOrders((previous) =>
        previous.map((item) =>
          String(item._id || item.id) === String(documentId)
            ? updatedOrder
            : item,
        ),
      );

      setSelectedOrder((previous) =>
        previous && String(previous._id || previous.id) === String(documentId)
          ? updatedOrder
          : previous,
      );
    } catch (updateError) {
      console.error("Order status update error:", updateError);
      alert(updateError.message || "Unable to update order status.");
    } finally {
      setUpdatingOrder("");
    }
  };

  // Format price
  const formatPrice = (price) => Number(price || 0).toLocaleString("en-PK");

  // Calculate subtotal
  const getSubtotal = (order) => {
    if (order.subtotal !== undefined) {
      return Number(order.subtotal);
    }

    return (
      order.products?.reduce(
        (sum, product) =>
          sum + Number(product.price || 0) * Number(product.quantity || 1),
        0,
      ) || 0
    );
  };

  // Customer information
  const getCustomerName = (order) =>
    order.customer?.name || order.customerName || "Customer";

  const getCustomerPhone = (order) =>
    order.customer?.phone || order.customerPhone || "N/A";

  const getCustomerEmail = (order) =>
    order.customer?.email || order.customerEmail || order.email || "N/A";

  const getCustomerAddress = (order) =>
    order.customer?.address || order.deliveryAddress?.address || "N/A";

  const getCustomerCity = (order) =>
    order.customer?.city || order.deliveryAddress?.city || "N/A";

  // Status buttons
  const renderStatusButtons = (order) => {
    const currentStatus = order.status || "Pending";

    const documentId = String(order._id || order.id);

    const isUpdating = updatingOrder === documentId;

    return (
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "6px",
          minWidth: "220px",
        }}
      >
        {statuses.map((status) => {
          const active = currentStatus === status;
          const colors = statusColors[status];

          return (
            <button
              key={status}
              type="button"
              disabled={isUpdating || active}
              onClick={() => updateStatus(order, status)}
              title={`Set status to ${status}`}
              style={{
                border: `1px solid ${active ? colors.border : "#e6ebe5"}`,
                borderRadius: "20px",
                padding: "7px 10px",
                fontSize: "10px",
                fontWeight: "700",
                cursor: active || isUpdating ? "default" : "pointer",
                background: active ? colors.background : "#ffffff",
                color: active ? colors.color : "#7c8980",
                opacity: isUpdating ? 0.55 : 1,
                transition: "all 0.2s ease",
                whiteSpace: "nowrap",
              }}
            >
              {active && <Check size={11} style={{ marginRight: 3 }} />}

              {isUpdating && active ? "Updating..." : status}
            </button>
          );
        })}
      </div>
    );
  };

  // Search and status filter
  const filteredOrders = orders.filter((order) => {
    const customerName = getCustomerName(order);

    const orderId = String(
      order.orderId || order.orderNumber || order._id || order.id || "",
    );

    const matchesSearch =
      customerName.toLowerCase().includes(search.toLowerCase()) ||
      orderId.toLowerCase().includes(search.toLowerCase());

    const orderStatus = order.status || "Pending";

    const matchesFilter = filter === "All" || orderStatus === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <main className="admin-orders-page">
      {/* Page Heading */}
      <div className="admin-orders-heading">
        <div>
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

      {/* Summary */}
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

      {/* Orders Table */}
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

        {loading ? (
          <div className="admin-orders-empty">
            <p>Loading orders...</p>
          </div>
        ) : error ? (
          <div className="admin-orders-empty">
            <ShoppingBag size={35} />
            <h3>Something went wrong</h3>
            <p>{error}</p>
          </div>
        ) : filteredOrders.length === 0 ? (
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
                  <th>Update Status</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order, index) => {
                  const documentId =
                    order.orderId ||
                    order.orderNumber ||
                    order._id ||
                    order.id ||
                    index;

                  return (
                    <tr key={String(documentId)}>
                      <td>#{documentId}</td>

                      <td>{getCustomerName(order)}</td>

                      <td>
                        {order.orderDate ||
                          (order.createdAt
                            ? new Date(order.createdAt).toLocaleDateString(
                                "en-PK",
                              )
                            : "N/A")}
                      </td>

                      <td>Rs. {formatPrice(order.total)}</td>

                      <td>{renderStatusButtons(order)}</td>

                      <td>
                        <button
                          className="admin-order-view-btn"
                          onClick={() => setSelectedOrder(order)}
                        >
                          <Eye size={16} /> View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Order Details Modal */}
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

                <h2>
                  #
                  {selectedOrder.orderId ||
                    selectedOrder.orderNumber ||
                    selectedOrder._id ||
                    selectedOrder.id}
                </h2>
              </div>

              <button onClick={() => setSelectedOrder(null)}>
                <X size={22} />
              </button>
            </div>

            {/* Customer Information */}
            <div className="admin-order-detail-section">
              <h3>Customer Information</h3>

              <p>
                <strong>Name:</strong> {getCustomerName(selectedOrder)}
              </p>

              <p>
                <strong>Email:</strong> {getCustomerEmail(selectedOrder)}
              </p>

              <p>
                <strong>Phone:</strong> {getCustomerPhone(selectedOrder)}
              </p>

              <p>
                <strong>Address:</strong> {getCustomerAddress(selectedOrder)}
              </p>

              <p>
                <strong>City:</strong> {getCustomerCity(selectedOrder)}
              </p>

              <p>
                <strong>Postal Code:</strong>{" "}
                {selectedOrder.customer?.postalCode ||
                  selectedOrder.deliveryAddress?.postalCode ||
                  "N/A"}
              </p>
            </div>

            {/* Products */}
            <div className="admin-order-detail-section">
              <h3>Products</h3>

              {selectedOrder.products?.length ? (
                selectedOrder.products.map((product, index) => (
                  <div
                    className="admin-order-product"
                    key={`${product.id || product.name}-${index}`}
                  >
                    {product.image && (
                      <img
                        src={product.image}
                        alt={product.name || "Product"}
                      />
                    )}

                    <div>
                      <strong>{product.name || "Product"}</strong>

                      <p>Quantity: {product.quantity || 1}</p>

                      <p>Price: Rs. {formatPrice(product.price)}</p>

                      {product.selectedSize && (
                        <p>Size: {product.selectedSize}</p>
                      )}

                      {product.selectedColor && (
                        <p>Colour: {product.selectedColor}</p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p>No product details available.</p>
              )}
            </div>

            {/* Payment and Delivery */}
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

              <div style={{ marginTop: "22px" }}>
                <label
                  style={{
                    display: "block",
                    color: "#3d5a4c",
                    fontWeight: "700",
                    marginBottom: "12px",
                  }}
                >
                  Update Order Status
                </label>

                {renderStatusButtons(selectedOrder)}
              </div>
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

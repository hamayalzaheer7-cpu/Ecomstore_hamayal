import { useState } from "react";
import { Search, Users, Eye, X } from "lucide-react";

function AdminCustomers() {
  const orders = JSON.parse(localStorage.getItem("elan-orders") || "[]");

  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // Create unique customers using email
  const customers = [];

  orders.forEach((order) => {
    const customer = order.customer || {};

    const email = String(customer.email || "")
      .trim()
      .toLowerCase();
    const phone = String(customer.phone || "")
      .replace(/\s/g, "")
      .trim();
    const name = String(customer.name || "Customer").trim();

    const customerKey = email || phone || name.toLowerCase();

    let existingCustomer = customers.find(
      (item) => item.customerKey === customerKey,
    );

    if (!existingCustomer) {
      existingCustomer = {
        customerKey,
        name,
        email,
        phone,
        address: customer.address || "",
        city: customer.city || "",
        orders: [],
        totalSpent: 0,
      };

      customers.push(existingCustomer);
    }

    existingCustomer.orders.push(order);

    if ((order.status || "").toLowerCase() !== "cancelled") {
      existingCustomer.totalSpent += Number(order.total || 0);
    }
  });

  const filteredCustomers = customers.filter((customer) => {
    const value = search.toLowerCase();

    return (
      customer.name.toLowerCase().includes(value) ||
      customer.email.toLowerCase().includes(value) ||
      customer.phone.toLowerCase().includes(value) ||
      customer.city.toLowerCase().includes(value)
    );
  });

  const formatPrice = (price) => Number(price || 0).toLocaleString("en-PK");

  return (
    <main className="admin-customers-page">
      <div className="admin-customers-heading">
        <div>
          <p>ÉLAN STUDIO / MANAGEMENT</p>
          <h1>Customers</h1>
          <span>View customer information and purchase history.</span>
        </div>

        <div className="admin-customers-count">
          <Users size={24} />
          <div>
            <strong>{customers.length}</strong>
            <span>Total Customers</span>
          </div>
        </div>
      </div>

      <section className="admin-customers-summary">
        <div>
          <span>Total Customers</span>
          <h2>{customers.length}</h2>
        </div>

        <div>
          <span>Total Orders</span>
          <h2>{orders.length}</h2>
        </div>

        <div>
          <span>Returning Customers</span>
          <h2>
            {customers.filter((customer) => customer.orders.length > 1).length}
          </h2>
        </div>
      </section>

      <section className="admin-customers-container">
        <div className="admin-customers-toolbar">
          <h3>Customer List</h3>

          <div className="admin-customers-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search name, email, phone or city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {filteredCustomers.length === 0 ? (
          <div className="admin-customers-empty">
            <Users size={35} />
            <h3>No customers found</h3>
            <p>Customer details will appear here after orders are placed.</p>
          </div>
        ) : (
          <div className="admin-customers-table-wrapper">
            <table className="admin-customers-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>City</th>
                  <th>Total Orders</th>
                  <th>Total Spent</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer.customerKey}>
                    <td>{customer.name}</td>
                    <td>{customer.email || "N/A"}</td>
                    <td>{customer.phone || "N/A"}</td>
                    <td>{customer.city || "N/A"}</td>
                    <td>{customer.orders.length}</td>
                    <td>Rs. {formatPrice(customer.totalSpent)}</td>
                    <td>
                      <button
                        className="admin-customer-view-btn"
                        onClick={() => setSelectedCustomer(customer)}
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

      {selectedCustomer && (
        <div
          className="admin-customer-modal-overlay"
          onClick={() => setSelectedCustomer(null)}
        >
          <div
            className="admin-customer-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-customer-modal-heading">
              <div>
                <p>CUSTOMER DETAILS</p>
                <h2>{selectedCustomer.name}</h2>
              </div>

              <button onClick={() => setSelectedCustomer(null)}>
                <X size={22} />
              </button>
            </div>

            <div className="admin-customer-information">
              <p>
                <strong>Email:</strong> {selectedCustomer.email || "N/A"}
              </p>
              <p>
                <strong>Phone:</strong> {selectedCustomer.phone || "N/A"}
              </p>
              <p>
                <strong>Address:</strong> {selectedCustomer.address || "N/A"}
              </p>
              <p>
                <strong>City:</strong> {selectedCustomer.city || "N/A"}
              </p>
              <p>
                <strong>Total Orders:</strong> {selectedCustomer.orders.length}
              </p>
              <p>
                <strong>Total Spent:</strong> Rs.{" "}
                {formatPrice(selectedCustomer.totalSpent)}
              </p>
            </div>

            <h3 className="admin-customer-history-title">Order History</h3>

            {selectedCustomer.orders.map((order, index) => (
              <div
                className="admin-customer-order"
                key={order.orderId || index}
              >
                <div>
                  <strong>#{order.orderId || "N/A"}</strong>
                  <p>{order.orderDate || "N/A"}</p>
                </div>

                <div>
                  <strong>Rs. {formatPrice(order.total)}</strong>
                  <p>{order.status || "Pending"}</p>
                </div>
              </div>
            ))}

            <button
              className="admin-customer-close-btn"
              onClick={() => setSelectedCustomer(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

export default AdminCustomers;

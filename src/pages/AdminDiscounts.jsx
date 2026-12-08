import { useState } from "react";
import { Tag, Plus, Pencil, Trash2, X } from "lucide-react";

function AdminDiscounts() {
  const [discounts, setDiscounts] = useState(() =>
    JSON.parse(localStorage.getItem("elan-discounts") || "[]"),
  );

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    code: "",
    type: "percentage",
    value: "",
    minOrder: "",
    expiry: "",
  });

  const saveDiscounts = (updatedDiscounts) => {
    setDiscounts(updatedDiscounts);
    localStorage.setItem("elan-discounts", JSON.stringify(updatedDiscounts));
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData({
      code: "",
      type: "percentage",
      value: "",
      minOrder: "",
      expiry: "",
    });

    setEditId(null);
    setShowForm(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const code = formData.code.trim().toUpperCase();
    const value = Number(formData.value);
    const minOrder = Number(formData.minOrder || 0);

    const duplicate = discounts.some(
      (discount) =>
        discount.code.toUpperCase() === code && discount.id !== editId,
    );

    if (duplicate) {
      alert("This coupon code already exists!");
      return;
    }

    if (formData.type === "percentage" && value > 100) {
      alert("Percentage discount cannot exceed 100%!");
      return;
    }

    const discountData = {
      ...formData,
      code,
      value,
      minOrder,
    };

    if (editId) {
      const updatedDiscounts = discounts.map((discount) =>
        discount.id === editId ? { ...discount, ...discountData } : discount,
      );

      saveDiscounts(updatedDiscounts);
    } else {
      const newDiscount = {
        id: Date.now(),
        ...discountData,
        active: true,
      };

      saveDiscounts([...discounts, newDiscount]);
    }

    resetForm();
  };

  const handleEdit = (discount) => {
    setFormData({
      code: discount.code,
      type: discount.type,
      value: discount.value,
      minOrder: discount.minOrder,
      expiry: discount.expiry,
    });

    setEditId(discount.id);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this coupon?")) {
      saveDiscounts(discounts.filter((discount) => discount.id !== id));
    }
  };

  const toggleStatus = (id) => {
    const updatedDiscounts = discounts.map((discount) =>
      discount.id === id ? { ...discount, active: !discount.active } : discount,
    );

    saveDiscounts(updatedDiscounts);
  };

  const today = new Date().toISOString().split("T")[0];

  const activeDiscounts = discounts.filter(
    (discount) => discount.active && discount.expiry >= today,
  ).length;

  return (
    <main className="admin-discounts-page">
      <div className="admin-discounts-heading">
        <div>
          <p>ÉLAN STUDIO / MANAGEMENT</p>
          <h1>Discounts & Coupons</h1>
          <span>Create and manage your store discount codes.</span>
        </div>

        <button
          className="admin-discount-add-btn"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          <Plus size={18} /> Create Coupon
        </button>
      </div>

      <section className="admin-discounts-summary">
        <div>
          <Tag size={22} />
          <span>Total Coupons</span>
          <h2>{discounts.length}</h2>
        </div>

        <div>
          <Tag size={22} />
          <span>Active Coupons</span>
          <h2>{activeDiscounts}</h2>
        </div>

        <div>
          <Tag size={22} />
          <span>Inactive / Expired</span>
          <h2>{discounts.length - activeDiscounts}</h2>
        </div>
      </section>

      {showForm && (
        <section className="admin-discount-form-container">
          <div className="admin-discount-form-heading">
            <h3>{editId ? "Edit Coupon" : "Create New Coupon"}</h3>

            <button onClick={resetForm}>
              <X size={21} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="admin-discount-form-grid">
              <div>
                <label>Coupon Code</label>
                <input
                  type="text"
                  name="code"
                  placeholder="e.g. ELAN20"
                  value={formData.code}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label>Discount Type</label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (Rs.)</option>
                </select>
              </div>

              <div>
                <label>Discount Value</label>
                <input
                  type="number"
                  name="value"
                  placeholder="Enter discount"
                  min="1"
                  max={formData.type === "percentage" ? "100" : undefined}
                  value={formData.value}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label>Minimum Order (Rs.)</label>
                <input
                  type="number"
                  name="minOrder"
                  placeholder="e.g. 3000"
                  min="0"
                  value={formData.minOrder}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label>Expiry Date</label>
                <input
                  type="date"
                  name="expiry"
                  min={today}
                  value={formData.expiry}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="admin-discount-form-actions">
              <button type="button" onClick={resetForm}>
                Cancel
              </button>

              <button type="submit">
                {editId ? "Update Coupon" : "Save Coupon"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="admin-discounts-container">
        <h3>All Coupons</h3>

        {discounts.length === 0 ? (
          <div className="admin-discounts-empty">
            <Tag size={35} />
            <h3>No coupons yet</h3>
            <p>Create your first discount coupon.</p>
          </div>
        ) : (
          <div className="admin-discounts-table-wrapper">
            <table className="admin-discounts-table">
              <thead>
                <tr>
                  <th>Coupon Code</th>
                  <th>Discount</th>
                  <th>Minimum Order</th>
                  <th>Expiry Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {discounts.map((discount) => {
                  const expired = discount.expiry < today;
                  const isActive = discount.active && !expired;

                  return (
                    <tr key={discount.id}>
                      <td>
                        <strong>{discount.code}</strong>
                      </td>

                      <td>
                        {discount.type === "percentage"
                          ? `${discount.value}%`
                          : `Rs. ${discount.value}`}
                      </td>

                      <td>
                        Rs.{" "}
                        {Number(discount.minOrder || 0).toLocaleString("en-PK")}
                      </td>

                      <td>{discount.expiry}</td>

                      <td>
                        <button
                          className={
                            isActive
                              ? "admin-discount-status active"
                              : "admin-discount-status inactive"
                          }
                          onClick={() => toggleStatus(discount.id)}
                          disabled={expired}
                        >
                          {expired
                            ? "Expired"
                            : isActive
                              ? "Active"
                              : "Inactive"}
                        </button>
                      </td>

                      <td>
                        <div className="admin-discount-actions">
                          <button onClick={() => handleEdit(discount)}>
                            <Pencil size={17} />
                          </button>

                          <button onClick={() => handleDelete(discount.id)}>
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminDiscounts;

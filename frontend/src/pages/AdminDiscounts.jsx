import { useEffect, useState } from "react";
import { Tag, Plus, Pencil, Trash2, X } from "lucide-react";

const API_URL = "http://localhost:5000/api/discounts";

function AdminDiscounts() {
  const [discounts, setDiscounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    code: "",
    type: "percentage",
    value: "",
    minOrder: "",
    expiry: "",
  });

  // Current date
  const getToday = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const today = getToday();

  // GET ALL DISCOUNTS FROM MONGODB
  const fetchDiscounts = async () => {
    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Unable to load coupons.");
      }

      const data = await response.json();

      setDiscounts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching discounts:", error);
      alert("Unable to load coupons from MongoDB.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDiscounts();
  }, []);

  // Get MongoDB ID or legacy ID
  const getDiscountId = (discount) => {
    return discount._id || discount.id || discount.code;
  };

  // Form input changes
  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // Reset form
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

  // CREATE OR UPDATE COUPON
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    const code = formData.code.trim().toUpperCase();
    const value = Number(formData.value);
    const minOrder = Number(formData.minOrder || 0);

    if (!code) {
      alert("Please enter a coupon code.");
      return;
    }

    if (!Number.isFinite(value) || value <= 0) {
      alert("Please enter a valid discount value.");
      return;
    }

    if (!Number.isFinite(minOrder) || minOrder < 0) {
      alert("Please enter a valid minimum order amount.");
      return;
    }

    if (formData.type === "percentage" && value > 100) {
      alert("Percentage discount cannot exceed 100%!");
      return;
    }

    if (!formData.expiry || formData.expiry < today) {
      alert("Please select a valid future expiry date.");
      return;
    }

    // Check duplicate coupon code
    const duplicate = discounts.some(
      (discount) =>
        discount.code?.toUpperCase() === code &&
        getDiscountId(discount) !== editId,
    );

    if (duplicate) {
      alert("This coupon code already exists!");
      return;
    }

    const discountData = {
      code,
      type: formData.type,
      value,
      minOrder,
      expiry: formData.expiry,
    };

    try {
      setSaving(true);

      let response;

      if (editId) {
        // UPDATE EXISTING COUPON
        response = await fetch(`${API_URL}/${encodeURIComponent(editId)}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...discountData,
            updatedAt: new Date().toISOString(),
          }),
        });
      } else {
        // CREATE NEW COUPON
        response = await fetch(API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...discountData,
            active: true,
            isActive: true,
            createdAt: new Date().toISOString(),
          }),
        });
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save coupon.");
      }

      await fetchDiscounts();
      resetForm();
    } catch (error) {
      console.error("Error saving coupon:", error);
      alert(error.message || "Unable to save coupon. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // EDIT COUPON
  const handleEdit = (discount) => {
    setFormData({
      code: discount.code || "",
      type: discount.type || "percentage",
      value: discount.value ?? "",
      minOrder: discount.minOrder ?? "",
      expiry: discount.expiry || "",
    });

    setEditId(getDiscountId(discount));
    setShowForm(true);
  };

  // DELETE COUPON
  const handleDelete = async (discount) => {
    const id = getDiscountId(discount);

    if (window.confirm("Are you sure you want to delete this coupon?")) {
      try {
        const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`, {
          method: "DELETE",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to delete coupon.");
        }

        await fetchDiscounts();
      } catch (error) {
        console.error("Error deleting coupon:", error);
        alert(error.message || "Unable to delete coupon. Please try again.");
      }
    }
  };

  // ACTIVATE / DEACTIVATE COUPON
  const toggleStatus = async (discount) => {
    try {
      const id = getDiscountId(discount);

      const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          active: !discount.active,
          isActive: !discount.active,
          updatedAt: new Date().toISOString(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update coupon status.");
      }

      await fetchDiscounts();
    } catch (error) {
      console.error("Error updating coupon status:", error);
      alert(error.message || "Unable to update coupon status.");
    }
  };

  // ACTIVE COUPONS COUNT
  const activeDiscounts = discounts.filter(
    (discount) =>
      discount.active !== false &&
      discount.isActive !== false &&
      discount.expiry >= today,
  ).length;

  return (
    <main className="admin-discounts-page">
      <div className="admin-discounts-heading">
        <div>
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

      {/* Summary Cards */}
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

      {/* Coupon Form */}
      {showForm && (
        <section className="admin-discount-form-container">
          <div className="admin-discount-form-heading">
            <h3>{editId ? "Edit Coupon" : "Create New Coupon"}</h3>

            <button onClick={resetForm} type="button">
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
              <button type="button" onClick={resetForm} disabled={saving}>
                Cancel
              </button>

              <button type="submit" disabled={saving}>
                {saving
                  ? "Saving..."
                  : editId
                    ? "Update Coupon"
                    : "Save Coupon"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* All Coupons */}
      <section className="admin-discounts-container">
        <h3>All Coupons</h3>

        {loading ? (
          <div className="admin-discounts-empty">
            <p>Loading coupons...</p>
          </div>
        ) : discounts.length === 0 ? (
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

                  const isActive =
                    discount.active !== false &&
                    discount.isActive !== false &&
                    !expired;

                  return (
                    <tr key={getDiscountId(discount)}>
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
                          onClick={() => toggleStatus(discount)}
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
                          <button
                            onClick={() => handleEdit(discount)}
                            title="Edit Coupon"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            onClick={() => handleDelete(discount)}
                            title="Delete Coupon"
                          >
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

import { useState } from "react";
import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  Phone,
  Home,
  MapPinned,
  ArrowRight,
} from "lucide-react";

function CustomerAddresses() {
  const customer = (() => {
    try {
      return JSON.parse(localStorage.getItem("elan-customer-login") || "null");
    } catch {
      return null;
    }
  })();

  const customerId = customer?.id || "guest";

  const [addresses, setAddresses] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("elan-addresses") || "{}");

      return saved[customerId] || [];
    } catch {
      return [];
    }
  });

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    fullName: customer?.name || "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
  });

  function saveAddresses(updatedAddresses) {
    try {
      const saved = JSON.parse(localStorage.getItem("elan-addresses") || "{}");

      saved[customerId] = updatedAddresses;

      localStorage.setItem("elan-addresses", JSON.stringify(saved));

      setAddresses(updatedAddresses);
    } catch (error) {
      console.error("Address saving error:", error);
      alert("Unable to save address. Please try again.");
    }
  }

  function handleChange(e) {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();

    let updatedAddresses;

    if (editId) {
      updatedAddresses = addresses.map((item) =>
        item.id === editId ? { ...formData, id: editId } : item,
      );
    } else {
      const newAddress = {
        ...formData,
        id: Date.now(),
      };

      updatedAddresses = [...addresses, newAddress];
    }

    saveAddresses(updatedAddresses);
    resetForm();
  }

  function handleEdit(address) {
    setFormData({
      fullName: address.fullName || "",
      phone: address.phone || "",
      address: address.address || "",
      city: address.city || "",
      postalCode: address.postalCode || "",
    });

    setEditId(address.id);
    setShowForm(true);
  }

  function handleDelete(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this address?",
    );

    if (!confirmDelete) return;

    const updatedAddresses = addresses.filter((item) => item.id !== id);

    saveAddresses(updatedAddresses);
  }

  function resetForm() {
    setFormData({
      fullName: customer?.name || "",
      phone: "",
      address: "",
      city: "",
      postalCode: "",
    });

    setEditId(null);
    setShowForm(false);
  }

  return (
    <div className="customer-address-page">
      {/* Page Header */}
      <section className="customer-address-banner">
        <div>
          <span className="customer-address-eyebrow">DELIVERY INFORMATION</span>

          <h1>My Addresses</h1>

          <p>
            Save and manage your delivery details for a smoother shopping
            experience.
          </p>
        </div>

        <div className="customer-address-banner-icon">
          <MapPinned size={70} strokeWidth={1} />
        </div>
      </section>

      {/* Address Section Heading */}
      <section className="customer-address-content">
        <div className="customer-address-heading">
          <div>
            <span>YOUR LOCATIONS</span>
            <h2>Saved Addresses</h2>
            <p>
              {addresses.length} saved{" "}
              {addresses.length === 1 ? "address" : "addresses"}
            </p>
          </div>

          {!showForm && (
            <button
              className="customer-add-address-btn"
              onClick={() => setShowForm(true)}
            >
              <Plus size={17} />
              Add New Address
            </button>
          )}
        </div>

        {/* Address Form */}
        {showForm && (
          <form className="customer-address-form" onSubmit={handleSubmit}>
            <div className="customer-address-form-heading">
              <div>
                <span>
                  {editId ? "UPDATE DETAILS" : "NEW DELIVERY LOCATION"}
                </span>

                <h2>{editId ? "Edit Address" : "Add New Address"}</h2>
              </div>

              <button
                type="button"
                onClick={resetForm}
                className="customer-address-close"
                aria-label="Close address form"
              >
                <X size={19} />
              </button>
            </div>

            <div className="customer-address-fields">
              <div className="customer-address-field">
                <label>Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  placeholder="Enter your full name"
                />
              </div>

              <div className="customer-address-field">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  placeholder="03XXXXXXXXX"
                />
              </div>

              <div className="customer-address-field full">
                <label>Complete Address</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  placeholder="House number, street, area"
                  rows={3}
                />
              </div>

              <div className="customer-address-field">
                <label>City</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  placeholder="Enter your city"
                />
              </div>

              <div className="customer-address-field">
                <label>Postal Code</label>
                <input
                  type="text"
                  name="postalCode"
                  value={formData.postalCode}
                  onChange={handleChange}
                  placeholder="Enter postal code"
                />
              </div>
            </div>

            <div className="customer-address-form-actions">
              <button
                type="button"
                className="customer-address-cancel"
                onClick={resetForm}
              >
                Cancel
              </button>

              <button type="submit" className="customer-address-save">
                <Save size={16} />
                {editId ? "Update Address" : "Save Address"}
              </button>
            </div>
          </form>
        )}

        {/* Saved Addresses */}
        {addresses.length === 0 ? (
          <div className="customer-address-empty">
            <div className="customer-address-empty-icon">
              <MapPin size={35} />
            </div>

            <h2>No Addresses Saved</h2>

            <p>
              You haven't added a delivery address yet. Add one to make your
              future checkout easier.
            </p>

            {!showForm && (
              <button onClick={() => setShowForm(true)}>
                <Plus size={16} />
                Add Your First Address
              </button>
            )}
          </div>
        ) : (
          <div className="customer-address-grid">
            {addresses.map((item) => (
              <article className="customer-address-card" key={item.id}>
                <div className="customer-address-card-heading">
                  <div className="customer-address-card-icon">
                    <MapPin size={20} />
                  </div>

                  <span>DELIVERY ADDRESS</span>
                </div>

                <h3>{item.fullName}</h3>

                <div className="customer-address-details">
                  <p>
                    <Phone size={15} />
                    {item.phone}
                  </p>

                  <p>
                    <Home size={15} />
                    {item.address}
                  </p>

                  <p>
                    <MapPinned size={15} />
                    {item.city}
                    {item.postalCode && ` - ${item.postalCode}`}
                  </p>
                </div>

                <div className="customer-address-card-actions">
                  <button
                    onClick={() => handleEdit(item)}
                    className="customer-address-edit"
                  >
                    <Pencil size={15} />
                    Edit Address
                  </button>

                  <button
                    onClick={() => handleDelete(item.id)}
                    className="customer-address-delete"
                    title="Delete address"
                    aria-label="Delete address"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Bottom Note */}
      <div className="customer-address-note">
        <MapPin size={18} />
        <p>
          Make sure your delivery details are correct before placing an order.
        </p>
        <ArrowRight size={16} />
      </div>
    </div>
  );
}

export default CustomerAddresses;

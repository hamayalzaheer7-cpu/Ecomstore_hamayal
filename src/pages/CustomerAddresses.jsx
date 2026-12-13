import { useState } from "react";
import { MapPin, Plus, Pencil, Trash2, X, Save } from "lucide-react";

function CustomerAddresses() {
  const customer = JSON.parse(
    localStorage.getItem("elan-customer-login") || "null",
  );

  const customerId = customer?.id;

  const [addresses, setAddresses] = useState(() => {
    const saved = JSON.parse(localStorage.getItem("elan-addresses") || "{}");

    return saved[customerId] || [];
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
    const saved = JSON.parse(localStorage.getItem("elan-addresses") || "{}");

    saved[customerId] = updatedAddresses;

    localStorage.setItem("elan-addresses", JSON.stringify(saved));

    setAddresses(updatedAddresses);
  }

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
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
      fullName: address.fullName,
      phone: address.phone,
      address: address.address,
      city: address.city,
      postalCode: address.postalCode,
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
      <div className="customer-address-heading">
        <div>
          <h1>My Addresses</h1>
          <p>Manage your delivery addresses.</p>
        </div>

        <button
          className="customer-add-address-btn"
          onClick={() => setShowForm(true)}
        >
          <Plus size={17} />
          Add Address
        </button>
      </div>

      {showForm && (
        <form className="customer-address-form" onSubmit={handleSubmit}>
          <div className="customer-address-form-heading">
            <h2>{editId ? "Edit Address" : "Add New Address"}</h2>

            <button type="button" onClick={resetForm}>
              <X size={20} />
            </button>
          </div>

          <label>Full Name</label>
          <input
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            required
            placeholder="Enter your full name"
          />

          <label>Phone Number</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            required
            placeholder="03XXXXXXXXX"
          />

          <label>Complete Address</label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            required
            placeholder="House number, street, area"
            rows="3"
          />

          <div className="customer-address-form-row">
            <div>
              <label>City</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                required
                placeholder="Enter city"
              />
            </div>

            <div>
              <label>Postal Code</label>
              <input
                type="text"
                name="postalCode"
                value={formData.postalCode}
                onChange={handleChange}
                placeholder="Postal code"
              />
            </div>
          </div>

          <div className="customer-address-form-actions">
            <button type="button" onClick={resetForm}>
              Cancel
            </button>

            <button type="submit">
              <Save size={16} />
              {editId ? "Update Address" : "Save Address"}
            </button>
          </div>
        </form>
      )}

      {addresses.length === 0 ? (
        <div className="customer-address-empty">
          <MapPin size={42} />
          <h2>No Addresses Saved</h2>
          <p>Add your delivery address to make checkout easier.</p>
        </div>
      ) : (
        <div className="customer-address-grid">
          {addresses.map((item) => (
            <div className="customer-address-card" key={item.id}>
              <div className="customer-address-card-heading">
                <MapPin size={20} />
                <span>Delivery Address</span>
              </div>

              <h3>{item.fullName}</h3>
              <p>{item.phone}</p>
              <p>{item.address}</p>
              <p>
                {item.city}
                {item.postalCode && ` - ${item.postalCode}`}
              </p>

              <div className="customer-address-card-actions">
                <button onClick={() => handleEdit(item)}>
                  <Pencil size={15} />
                  Edit
                </button>

                <button onClick={() => handleDelete(item.id)}>
                  <Trash2 size={15} />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default CustomerAddresses;

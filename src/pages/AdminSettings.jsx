import { useState } from "react";
import { Settings, Save } from "lucide-react";

function AdminSettings() {
  const [settings, setSettings] = useState(() => {
    return {
      storeName: "ÉLAN STUDIO",
      email: "",
      phone: "",
      address: "",
      currency: "PKR",
      ...JSON.parse(localStorage.getItem("elan-settings") || "{}"),
    };
  });

  const [saved, setSaved] = useState(false);

  const handleChange = (e) => {
    setSettings({
      ...settings,
      [e.target.name]: e.target.value,
    });
    setSaved(false);
  };

  const handleSave = (e) => {
    e.preventDefault();

    localStorage.setItem("elan-settings", JSON.stringify(settings));

    window.dispatchEvent(new Event("elan-settings-updated"));

    setSaved(true);
  };

  return (
    <main className="admin-settings-page">
      <div className="admin-settings-heading">
        <div>
          <p>ÉLAN STUDIO / MANAGEMENT</p>
          <h1>Store Settings</h1>
          <span>Manage your store information and preferences.</span>
        </div>
        <Settings size={25} />
      </div>

      <form className="admin-settings-form" onSubmit={handleSave}>
        <h3>Store Information</h3>

        <label>Store Name</label>
        <input
          type="text"
          name="storeName"
          value={settings.storeName}
          onChange={handleChange}
          required
        />

        <label>Contact Email</label>
        <input
          type="email"
          name="email"
          value={settings.email}
          onChange={handleChange}
          placeholder="store@example.com"
        />

        <label>Phone Number</label>
        <input
          type="tel"
          name="phone"
          value={settings.phone}
          onChange={handleChange}
          placeholder="03XXXXXXXXX"
        />

        <label>Store Address</label>
        <textarea
          name="address"
          value={settings.address}
          onChange={handleChange}
          rows="3"
          placeholder="Enter store address"
        />

        <label>Currency</label>
        <select
          name="currency"
          value={settings.currency}
          onChange={handleChange}
        >
          <option value="PKR">PKR - Pakistani Rupee</option>
          <option value="USD">USD - US Dollar</option>
        </select>

        <button type="submit">
          <Save size={17} /> Save Settings
        </button>

        {saved && (
          <p className="admin-settings-success">Settings saved successfully!</p>
        )}
      </form>
    </main>
  );
}

export default AdminSettings;

import { useState, useEffect } from "react";
import { Settings, Save } from "lucide-react";
import "./AdminSettings.css";

const API_URL = "http://localhost:5000/api/settings";

const defaultSettings = {
  storeName: "ÉLAN STUDIO",
  email: "",
  phone: "",
  address: "",
  currency: "PKR",
};

function AdminSettings() {
  const [settings, setSettings] = useState(defaultSettings);
  const [settingId, setSettingId] = useState(null);

  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // LOAD SETTINGS FROM MONGODB
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Unable to load settings.");
        }

        const data = await response.json();

        // Find the existing store settings document
        const storeSettings =
          data.find(
            (item) =>
              item.id === "storeSettings" || item.key === "storeSettings",
          ) ||
          data.find(
            (item) =>
              item.storeName &&
              item.key !== "homepageSettings" &&
              item.id !== "homepageSettings",
          );

        if (storeSettings) {
          setSettingId(storeSettings._id);

          setSettings({
            ...defaultSettings,
            ...storeSettings,
          });
        }
      } catch (error) {
        console.error("Settings loading error:", error);
        alert("Unable to load store settings.");
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  // HANDLE INPUT CHANGES
  const handleChange = (e) => {
    setSettings({
      ...settings,
      [e.target.name]: e.target.value,
    });

    setSaved(false);
  };

  // SAVE SETTINGS TO MONGODB
  const handleSave = async (e) => {
    e.preventDefault();

    const updatedSettings = {
      storeName: settings.storeName.trim(),
      email: settings.email.trim(),
      phone: settings.phone.trim(),
      address: settings.address.trim(),
      currency: settings.currency,
    };

    if (!updatedSettings.storeName) {
      alert("Please enter a brand name.");
      return;
    }

    try {
      setSaving(true);

      const isUpdating = Boolean(settingId);

      const url = isUpdating ? `${API_URL}/${settingId}` : API_URL;

      const response = await fetch(url, {
        method: isUpdating ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: "storeSettings",
          key: "storeSettings",
          ...updatedSettings,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save settings.");
      }

      // Save MongoDB document ID
      if (data.setting?._id) {
        setSettingId(data.setting._id);
      }

      setSettings(updatedSettings);
      setSaved(true);

      alert("Store settings saved successfully!");
    } catch (error) {
      console.error("Settings save error:", error);
      alert(error.message || "Unable to save settings. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="admin-settings-page">
        <p className="admin-settings-loading">Loading settings...</p>
      </main>
    );
  }

  return (
    <main className="admin-settings-page">
      {/* PAGE HEADING */}
      <div className="admin-settings-heading">
        <div>
          <h1>
            Store Settings
            <Settings size={24} />
          </h1>

          <span>Manage your store information and preferences.</span>
        </div>
      </div>

      {/* SETTINGS FORM */}
      <form className="admin-settings-form" onSubmit={handleSave}>
        <div className="admin-settings-form-heading">
          <div>
            <h3>Store Information</h3>
            <p>Update your brand details and store preferences.</p>
          </div>

          <div className="admin-settings-heading-icon">
            <Settings size={21} />
          </div>
        </div>

        <div className="admin-settings-grid">
          {/* STORE NAME */}
          <div className="admin-settings-field">
            <label htmlFor="storeName">Brand / Store Name</label>

            <input
              id="storeName"
              type="text"
              name="storeName"
              value={settings.storeName}
              onChange={handleChange}
              placeholder="Enter your brand name"
              required
            />
          </div>

          {/* EMAIL */}
          <div className="admin-settings-field">
            <label htmlFor="email">Contact Email</label>

            <input
              id="email"
              type="email"
              name="email"
              value={settings.email}
              onChange={handleChange}
              placeholder="store@example.com"
            />
          </div>

          {/* PHONE */}
          <div className="admin-settings-field">
            <label htmlFor="phone">Phone Number</label>

            <input
              id="phone"
              type="tel"
              name="phone"
              value={settings.phone}
              onChange={handleChange}
              placeholder="03XXXXXXXXX"
            />
          </div>

          {/* CURRENCY */}
          <div className="admin-settings-field">
            <label htmlFor="currency">Currency</label>

            <select
              id="currency"
              name="currency"
              value={settings.currency}
              onChange={handleChange}
            >
              <option value="PKR">PKR - Pakistani Rupee</option>

              <option value="USD">USD - US Dollar</option>
            </select>
          </div>

          {/* ADDRESS */}
          <div className="admin-settings-field full-width">
            <label htmlFor="address">Store Address</label>

            <textarea
              id="address"
              name="address"
              value={settings.address}
              onChange={handleChange}
              rows="3"
              placeholder="Enter your store address"
            />
          </div>
        </div>

        {/* FORM FOOTER */}
        <div className="admin-settings-form-footer">
          {saved && (
            <p className="admin-settings-success">
              Settings saved successfully!
            </p>
          )}

          <button type="submit" disabled={saving}>
            <Save size={17} />
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>
    </main>
  );
}

export default AdminSettings;

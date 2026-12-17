import { useState, useEffect } from "react";
import { Settings, Save } from "lucide-react";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "../Config/firebase";

const defaultSettings = {
  storeName: "ÉLAN STUDIO",
  email: "",
  phone: "",
  address: "",
  currency: "PKR",
};

function AdminSettings() {
  const [settings, setSettings] = useState(defaultSettings);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load settings from Firebase
  useEffect(() => {
    const settingsRef = doc(db, "settings", "storeSettings");

    const unsubscribe = onSnapshot(
      settingsRef,
      (snapshot) => {
        if (snapshot.exists()) {
          setSettings({
            ...defaultSettings,
            ...snapshot.data(),
          });
        }

        setLoading(false);
      },
      (error) => {
        console.error("Settings loading error:", error);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  const handleChange = (e) => {
    setSettings({
      ...settings,
      [e.target.name]: e.target.value,
    });

    setSaved(false);
  };

  // Save settings in Firebase
  const handleSave = async (e) => {
    e.preventDefault();

    const updatedSettings = {
      ...settings,
      storeName: settings.storeName.trim(),
    };

    if (!updatedSettings.storeName) {
      alert("Please enter a brand name.");
      return;
    }

    try {
      await setDoc(doc(db, "settings", "storeSettings"), updatedSettings, {
        merge: true,
      });

      setSettings(updatedSettings);
      setSaved(true);

      alert("Store settings saved successfully!");
    } catch (error) {
      console.error("Settings save error:", error);
      alert("Unable to save settings. Please try again.");
    }
  };

  if (loading) {
    return <main className="admin-settings-page">Loading settings...</main>;
  }

  return (
    <main className="admin-settings-page">
      <div className="admin-settings-heading">
        <div>
          <p>{settings.storeName} / MANAGEMENT</p>
          <h1>
            Store Settings <Settings size={25} />
          </h1>
          <span>Manage your store information and preferences.</span>
        </div>
      </div>

      <form className="admin-settings-form" onSubmit={handleSave}>
        <h3>Store Information</h3>

        <label>Brand / Store Name</label>
        <input
          type="text"
          name="storeName"
          value={settings.storeName}
          onChange={handleChange}
          placeholder="Enter your brand name"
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
          <Save size={17} />
          Save Settings
        </button>

        {saved && (
          <p className="admin-settings-success">Settings saved successfully!</p>
        )}
      </form>
    </main>
  );
}

export default AdminSettings;

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LockKeyhole, LogOut, Save } from "lucide-react";

function CustomerSettings() {
  const navigate = useNavigate();

  const customer = JSON.parse(
    localStorage.getItem("elan-customer-login") || "null",
  );
  
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function handlePasswordChange(e) {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!customer) {
      setError("Please login again.");
      return;
    }

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Please fill all fields.");
      return;
    }

    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    const customers = JSON.parse(
      localStorage.getItem("elan-customers") || "[]",
    );

    const customerIndex = customers.findIndex(
      (item) => item.id === customer.id,
    );

    if (customerIndex === -1) {
      setError("Customer account not found.");
      return;
    }

    if (customers[customerIndex].password !== currentPassword) {
      setError("Current password is incorrect.");
      return;
    }

    customers[customerIndex].password = newPassword;

    localStorage.setItem("elan-customers", JSON.stringify(customers));

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");

    setMessage("Your password has been changed successfully!");
  }

  function handleLogout() {
    localStorage.removeItem("elan-customer-login");
    navigate("/");
  }

  return (
    <div className="customer-settings-page">
      <div className="customer-settings-heading">
        <h1>Account Settings</h1>
        <p>Manage your account security and preferences.</p>
      </div>

      <form className="customer-settings-card" onSubmit={handlePasswordChange}>
        <div className="customer-settings-title">
          <LockKeyhole size={23} />
          <div>
            <h2>Change Password</h2>
            <p>Update your account password.</p>
          </div>
        </div>

        <label>Current Password</label>
        <input
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          placeholder="Enter current password"
        />

        <label>New Password</label>
        <input
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="Enter new password"
        />

        <label>Confirm New Password</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Confirm new password"
        />

        {error && <p className="customer-settings-error">{error}</p>}

        {message && <p className="customer-settings-success">{message}</p>}

        <button type="submit" className="customer-settings-save">
          <Save size={17} />
          Update Password
        </button>
      </form>

      <div className="customer-settings-card customer-logout-card">
        <div className="customer-settings-title">
          <LogOut size={23} />
          <div>
            <h2>Logout</h2>
            <p>Sign out from your ÉLAN customer account.</p>
          </div>
        </div>

        <button className="customer-settings-logout" onClick={handleLogout}>
          <LogOut size={17} />
          Logout
        </button>
      </div>
    </div>
  );
}

export default CustomerSettings;

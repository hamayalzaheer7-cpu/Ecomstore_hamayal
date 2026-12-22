import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LockKeyhole,
  LogOut,
  Save,
  ShieldCheck,
  KeyRound,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
  signOut,
} from "firebase/auth";

import { auth } from "../Config/firebase";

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
  const [loading, setLoading] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  async function handlePasswordChange(e) {
    e.preventDefault();

    setMessage("");
    setError("");

    const user = auth.currentUser;

    if (!customer || !user) {
      setError("Please login again to change your password.");
      return;
    }

    if (customer.id !== user.uid) {
      setError("Your account session is invalid. Please login again.");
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

    if (currentPassword === newPassword) {
      setError("New password must be different from current password.");
      return;
    }

    try {
      setLoading(true);

      // Verify current password with Firebase Authentication
      const credential = EmailAuthProvider.credential(
        user.email,
        currentPassword,
      );

      await reauthenticateWithCredential(user, credential);

      // Update password in Firebase Authentication
      await updatePassword(user, newPassword);

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setMessage("Your password has been changed successfully!");
    } catch (err) {
      console.error("Password update error:", err);

      if (
        err.code === "auth/invalid-credential" ||
        err.code === "auth/wrong-password"
      ) {
        setError("Your current password is incorrect.");
      } else if (err.code === "auth/weak-password") {
        setError("Please choose a stronger password.");
      } else if (err.code === "auth/too-many-requests") {
        setError("Too many attempts. Please try again later.");
      } else if (err.code === "auth/requires-recent-login") {
        setError("Please login again and retry changing your password.");
      } else if (err.code === "auth/network-request-failed") {
        setError("Network error. Please check your internet connection.");
      } else {
        setError(err.message || "Unable to update password. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    try {
      setLogoutLoading(true);

      await signOut(auth);

      localStorage.removeItem("elan-customer-login");

      window.dispatchEvent(new Event("customer-login-updated"));

      navigate("/");
    } catch (err) {
      console.error("Logout error:", err);
      setError("Unable to logout. Please try again.");
      setLogoutLoading(false);
    }
  }

  return (
    <main className="customer-settings-page">
      <section className="customer-settings-banner">
        <div>
          <span className="customer-settings-eyebrow">
            MY ACCOUNT / PREFERENCES
          </span>

          <h1>Account Settings</h1>

          <p>Manage your account security and preferences.</p>
        </div>

        <div className="customer-settings-banner-icon">
          <ShieldCheck size={32} />
        </div>
      </section>

      <section className="customer-settings-section">
        <div className="customer-settings-section-heading">
          <div>
            <span className="customer-settings-section-label">
              ACCOUNT SECURITY
            </span>

            <h2>Security & Access</h2>

            <p>Keep your account secure and up to date.</p>
          </div>
        </div>

        <form
          className="customer-settings-card"
          onSubmit={handlePasswordChange}
        >
          <div className="customer-settings-title">
            <div className="customer-settings-title-icon">
              <LockKeyhole size={22} />
            </div>

            <div>
              <h2>Change Password</h2>
              <p>Update your account password securely.</p>
            </div>
          </div>

          <div className="customer-settings-password-fields">
            <div className="customer-settings-field">
              <label htmlFor="current-password">Current Password</label>

              <div className="customer-settings-input">
                <KeyRound size={18} />

                <input
                  id="current-password"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  autoComplete="current-password"
                  required
                />
              </div>
            </div>

            <div className="customer-settings-field">
              <label htmlFor="new-password">New Password</label>

              <div className="customer-settings-input">
                <LockKeyhole size={18} />

                <input
                  id="new-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  autoComplete="new-password"
                  required
                />
              </div>
            </div>

            <div className="customer-settings-field">
              <label htmlFor="confirm-password">Confirm New Password</label>

              <div className="customer-settings-input">
                <ShieldCheck size={18} />

                <input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  autoComplete="new-password"
                  required
                />
              </div>
            </div>
          </div>

          <div className="customer-settings-password-note">
            <ShieldCheck size={17} />
            <span>Password must contain at least 6 characters.</span>
          </div>

          {error && (
            <div className="customer-settings-feedback customer-settings-error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {message && (
            <div className="customer-settings-feedback customer-settings-success">
              <CheckCircle2 size={18} />
              <span>{message}</span>
            </div>
          )}

          <div className="customer-settings-form-footer">
            <button
              type="submit"
              className="customer-settings-save"
              disabled={loading}
            >
              <Save size={17} />
              {loading ? "Updating..." : "Update Password"}
            </button>
          </div>
        </form>

        <div className="customer-settings-card customer-logout-card">
          <div className="customer-settings-title">
            <div className="customer-settings-title-icon customer-logout-icon">
              <LogOut size={22} />
            </div>

            <div>
              <h2>Sign Out</h2>
              <p>Sign out from your ÉLAN customer account.</p>
            </div>
          </div>

          <div className="customer-settings-logout-content">
            <p>Ready to leave? You can safely sign out of your account.</p>

            <button
              type="button"
              className="customer-settings-logout"
              onClick={handleLogout}
              disabled={logoutLoading}
            >
              <LogOut size={17} />
              {logoutLoading ? "Logging out..." : "Logout"}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

export default CustomerSettings;

import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

import { signInWithEmailAndPassword, signOut } from "firebase/auth";

import { doc, getDoc } from "firebase/firestore";

import { auth, db } from "../Config/firebase";

function CustomerLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      // 1. Login customer through Firebase Authentication
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email.trim().toLowerCase(),
        password,
      );

      const user = userCredential.user;

      // 2. Get user information from common users collection
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);

      // 3. Check whether user document exists
      if (!userSnap.exists()) {
        await signOut(auth);
        setError(
          "Your account profile has not been migrated to the users collection yet.",
        );
        return;
      }

      const userData = userSnap.data();

      // 4. Check customer role
      if (userData.role !== "customer") {
        await signOut(auth);
        setError("You are not authorized to access the customer account.");
        return;
      }

      // 5. Save customer information
      const customer = {
        id: user.uid,
        name: userData.name || user.displayName || "",
        email: user.email,
        phone: userData.phone || "",
        role: userData.role,
      };

      // 6. Save login information in LocalStorage
      localStorage.setItem("elan-customer-login", JSON.stringify(customer));

      // 7. Update Navbar and CartContext
      window.dispatchEvent(new Event("customer-login-updated"));

      // 8. Redirect to customer dashboard
      const destination = location.state?.from || "/customer-dashboard";

      navigate(destination, { replace: true });
    } catch (error) {
      console.log("Login Error:", error.code, error.message);

      // Logout if authentication succeeded but profile loading failed
      if (auth.currentUser) {
        try {
          await signOut(auth);
        } catch (logoutError) {
          console.log("Session cleanup error:", logoutError);
        }
      }

      if (
        error.code === "auth/invalid-credential" ||
        error.code === "auth/user-not-found" ||
        error.code === "auth/wrong-password"
      ) {
        setError("Invalid email or password.");
      } else if (error.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else if (error.code === "auth/user-disabled") {
        setError("This account has been disabled.");
      } else if (error.code === "auth/too-many-requests") {
        setError("Too many attempts. Please try again later.");
      } else if (error.code === "permission-denied") {
        setError("Database permission denied. Check Firebase Rules.");
      } else {
        setError("Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <form className="admin-login-form" onSubmit={handleLogin}>
        <h2>
          ELAN<span>.</span>
        </h2>

        <p>Customer Login</p>

        <label>Email Address</label>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Password</label>
        <input
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && <p className="admin-login-error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>

        <p>
          Don't have an account?{" "}
          <Link to="/customer-signup" state={location.state}>
            Create Account
          </Link>
        </p>
      </form>

      <Link to="/" className="back-home">
        ← Back to Home
      </Link>
    </div>
  );
}

export default CustomerLogin;

import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import { signInWithEmailAndPassword, signOut } from "firebase/auth";

import { doc, getDoc } from "firebase/firestore";

import { auth, db } from "../Config/firebase";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    let signedInUser = null;

    try {
      // 1. Login through Firebase Authentication
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email.trim().toLowerCase(),
        password,
      );

      const user = userCredential.user;
      signedInUser = user;

      // 2. Get admin information from common users collection
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);

      // 3. Check whether user document exists
      if (!userSnap.exists()) {
        await signOut(auth);
        signedInUser = null;

        setError("Admin profile not found in users collection.");
        return;
      }

      const userData = userSnap.data();

      // 4. Check admin role
      if (userData.role !== "admin") {
        await signOut(auth);
        signedInUser = null;

        setError("You are not authorized to access the admin panel.");
        return;
      }

      // 5. Admin login successful
      localStorage.setItem("elan-admin-login", "true");

      // 6. Redirect to admin dashboard
      navigate("/admin", { replace: true });
    } catch (error) {
      console.log("Admin Login Error:", error.code, error.message);

      // Sign out if authentication succeeded but another step failed
      if (signedInUser && auth.currentUser?.uid === signedInUser.uid) {
        await signOut(auth);
      }

      if (
        error.code === "auth/invalid-credential" ||
        error.code === "auth/user-not-found" ||
        error.code === "auth/wrong-password"
      ) {
        setError("Invalid email or password.");
      } else if (error.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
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

        <p>Admin Login</p>

        <label>Email Address</label>
        <input
          type="email"
          placeholder="Enter admin email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Password</label>
        <input
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && <p className="admin-login-error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      <Link to="/" className="back-home">
        ← Back to Home
      </Link>
    </div>
  );
}

export default AdminLogin;

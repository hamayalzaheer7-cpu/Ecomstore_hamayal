import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";

import { doc, setDoc, serverTimestamp } from "firebase/firestore";

import { auth, db } from "../Config/firebase";

function CustomerSignup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const handleSignup = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      // 1. Create customer account in Firebase Authentication
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email.trim().toLowerCase(),
        password,
      );

      const user = userCredential.user;

      // 2. Save customer name in Firebase Authentication profile
      await updateProfile(user, {
        displayName: name.trim(),
      });

      // 3. Save customer details in common users collection
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        name: name.trim(),
        email: user.email,
        phone: phone.trim(),
        address: "",
        role: "customer",
        createdAt: serverTimestamp(),
      });

      // 4. Automatically login after signup
      localStorage.setItem(
        "elan-customer-login",
        JSON.stringify({
          id: user.uid,
          name: name.trim(),
          email: user.email,
          phone: phone.trim(),
          role: "customer",
        }),
      );

      // 5. Update Navbar and CartContext
      window.dispatchEvent(new Event("customer-login-updated"));

      // 6. Redirect to previous page
      const destination = location.state?.from || "/customer-dashboard";

      navigate(destination, { replace: true });
    } catch (error) {
      console.log("Signup Error:", error.code, error.message);

      if (error.code === "auth/email-already-in-use") {
        setError("This email is already registered.");
      } else if (error.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else if (error.code === "auth/weak-password") {
        setError("Password must be at least 6 characters.");
      } else if (error.code === "auth/network-request-failed") {
        setError("Network error. Please check your internet connection.");
      } else if (error.code === "permission-denied") {
        setError("Database permission denied. Please check Firebase Rules.");
      } else {
        setError(
          "Something went wrong. Your account may have been created, but your profile could not be saved. Please check Firebase.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <form className="admin-login-form" onSubmit={handleSignup}>
        <h2>
          ELAN<span>.</span>
        </h2>

        <p>Create Your Account</p>

        <label>Full Name</label>
        <input
          type="text"
          placeholder="Enter your full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <label>Email Address</label>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Phone Number</label>
        <input
          type="tel"
          placeholder="03XXXXXXXXX"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />

        <label>Password</label>
        <input
          type="password"
          placeholder="Create a password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={6}
          required
        />

        {error && <p className="admin-login-error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Creating Account..." : "Create Account"}
        </button>

        <p>
          Already have an account?{" "}
          <Link to="/customer-login" state={location.state}>
            Login
          </Link>
        </p>
      </form>

      <Link to="/" className="back-home">
        ← Back to Home
      </Link>
    </div>
  );
}

export default CustomerSignup;

import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShoppingBag,
} from "lucide-react";

import { auth, db } from "../Config/firebase";

function CustomerLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [storeName, setStoreName] = useState("ÉLAN STUDIO");

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const unsubscribe = onSnapshot(
      doc(db, "settings", "storeSettings"),
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          setStoreName(data.storeName || "ÉLAN STUDIO");
        }
      },
      (err) => console.error("Store settings error:", err),
    );

    return () => unsubscribe();
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email.trim().toLowerCase(),
        password,
      );

      const user = userCredential.user;
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        await signOut(auth);
        setError(
          "Your account profile could not be found. Please contact support.",
        );
        return;
      }

      const userData = userSnap.data();

      if (userData.role !== "customer") {
        await signOut(auth);
        setError("This account is not registered as a customer account.");
        return;
      }

      const customer = {
        id: user.uid,
        name: userData.name || user.displayName || "",
        email: user.email,
        phone: userData.phone || "",
        role: userData.role,
      };

      localStorage.setItem("elan-customer-login", JSON.stringify(customer));
      window.dispatchEvent(new Event("customer-login-updated"));

      const destination = location.state?.from || "/customer-dashboard";
      navigate(destination, { replace: true });
    } catch (err) {
      console.error("Customer Login Error:", err);

      if (
        err.code === "auth/invalid-credential" ||
        err.code === "auth/user-not-found" ||
        err.code === "auth/wrong-password"
      ) {
        setError("Invalid email or password.");
      } else if (err.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else if (err.code === "auth/user-disabled") {
        setError("This account has been disabled.");
      } else if (err.code === "auth/too-many-requests") {
        setError("Too many attempts. Please try again later.");
      } else if (err.code === "permission-denied") {
        setError("Database permission denied. Please check Firebase Rules.");
      } else {
        setError("Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="customer-auth-page">
      <section className="customer-auth-card">
        <div className="customer-auth-visual customer-auth-login-visual">
          <Link to="/" className="customer-auth-back">
            <ArrowLeft size={17} />
            Back to store
          </Link>

          <div className="customer-auth-visual-content">
            <span className="customer-auth-eyebrow">WELCOME BACK</span>
            <h1>Good style starts with you.</h1>
            <p>
              Sign in to explore your saved favourites, manage your orders and
              enjoy a seamless shopping experience.
            </p>
            <div className="customer-auth-visual-line" />
            <span className="customer-auth-visual-brand">{storeName}</span>
          </div>
        </div>

        <div className="customer-auth-content">
          <Link to="/" className="customer-auth-mobile-brand">
            {storeName}
          </Link>

          <div className="customer-auth-icon">
            <ShoppingBag size={23} />
          </div>

          <span className="customer-auth-eyebrow">YOUR ACCOUNT</span>
          <h2>Welcome back</h2>
          <p className="customer-auth-subtitle">
            Enter your details to access your account.
          </p>

          <form className="customer-auth-form" onSubmit={handleLogin}>
            <label htmlFor="customer-login-email">Email address</label>
            <div className="customer-auth-input-wrap">
              <Mail size={18} />
              <input
                id="customer-login-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <label htmlFor="customer-login-password">Password</label>
            <div className="customer-auth-input-wrap">
              <LockKeyhole size={18} />
              <input
                id="customer-login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="customer-auth-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {error && (
              <p className="customer-auth-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="customer-auth-submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="customer-auth-switch">
            Don't have an account?{" "}
            <Link to="/customer-signup" state={location.state}>
              Create an account
            </Link>
          </p>

          <p className="customer-auth-bottom-note">
            A thoughtful shopping experience, just for you.
          </p>
        </div>
      </section>
    </main>
  );
}

export default CustomerLogin;

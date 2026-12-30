import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc, serverTimestamp, onSnapshot } from "firebase/firestore";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Phone,
  UserRound,
  UserPlus,
} from "lucide-react";

import { auth, db } from "../Config/firebase";

function CustomerSignup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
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

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email.trim().toLowerCase(),
        password,
      );

      const user = userCredential.user;

      await updateProfile(user, {
        displayName: name.trim(),
      });

      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        name: name.trim(),
        email: user.email,
        phone: phone.trim(),
        address: "",
        role: "customer",
        createdAt: serverTimestamp(),
      });

      const customer = {
        id: user.uid,
        name: name.trim(),
        email: user.email,
        phone: phone.trim(),
        role: "customer",
      };

      localStorage.setItem("elan-customer-login", JSON.stringify(customer));
      window.dispatchEvent(new Event("customer-login-updated"));

      const destination = location.state?.from || "/customer-dashboard";
      navigate(destination, { replace: true });
    } catch (err) {
      console.error("Customer Signup Error:", err);

      if (err.code === "auth/email-already-in-use") {
        setError("This email is already registered.");
      } else if (err.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else if (err.code === "auth/weak-password") {
        setError("Password must be at least 6 characters.");
      } else if (err.code === "auth/network-request-failed") {
        setError("Network error. Please check your internet connection.");
      } else if (err.code === "permission-denied") {
        setError("Database permission denied. Please check Firebase Rules.");
      } else {
        setError(
          "Something went wrong. Please try again or check your Firebase settings.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="customer-auth-page">
      <section className="customer-auth-card customer-auth-signup-card">
        <div className="customer-auth-visual customer-auth-signup-visual">
          <Link to="/" className="customer-auth-back">
            <ArrowLeft size={17} />
            Back to store
          </Link>

          <div className="customer-auth-visual-content">
            <span className="customer-auth-eyebrow">A LITTLE MORE YOU</span>
            <h1>Make room for your next favourite.</h1>
            <p>
              Create your account to save the pieces you love and keep
              everything about your shopping journey in one place.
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
            <UserPlus size={23} />
          </div>

          <span className="customer-auth-eyebrow">JOIN OUR COMMUNITY</span>
          <h2>Create your account</h2>
          <p className="customer-auth-subtitle">
            Fill in your details to get started.
          </p>

          <form className="customer-auth-form" onSubmit={handleSignup}>
            <label htmlFor="customer-signup-name">Full name</label>
            <div className="customer-auth-input-wrap">
              <UserRound size={18} />
              <input
                id="customer-signup-name"
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                required
              />
            </div>

            <label htmlFor="customer-signup-email">Email address</label>
            <div className="customer-auth-input-wrap">
              <Mail size={18} />
              <input
                id="customer-signup-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <label htmlFor="customer-signup-phone">Phone number</label>
            <div className="customer-auth-input-wrap">
              <Phone size={18} />
              <input
                id="customer-signup-phone"
                type="tel"
                placeholder="03XXXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
                required
              />
            </div>

            <label htmlFor="customer-signup-password">Password</label>
            <div className="customer-auth-input-wrap">
              <LockKeyhole size={18} />
              <input
                id="customer-signup-password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                minLength={6}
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
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="customer-auth-switch">
            Already have an account?{" "}
            <Link to="/customer-login" state={location.state}>
              Sign in
            </Link>
          </p>

          <p className="customer-auth-bottom-note">
            Your style journey begins here.
          </p>
        </div>
      </section>
    </main>
  );
}

export default CustomerSignup;

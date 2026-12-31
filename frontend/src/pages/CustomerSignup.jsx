import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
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

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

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

  // Get Store Settings from MongoDB
  useEffect(() => {
    const getStoreSettings = async () => {
      try {
        const response = await fetch(`${API_URL}/api/settings`);

        if (!response.ok) {
          throw new Error("Unable to load store settings.");
        }

        const settings = await response.json();

        const storeSettings = settings.find(
          (setting) => setting.id === "storeSettings",
        );

        if (storeSettings?.storeName) {
          setStoreName(storeSettings.storeName);
        }
      } catch (error) {
        console.error("Store Settings Error:", error);
      }
    };

    getStoreSettings();
  }, []);

  // Customer Signup
  const handleSignup = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Signup failed.");
      }

      // Save JWT Token
      localStorage.setItem("elan-customer-token", data.token);

      // Save Customer Information
      const customer = {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        phone: phone.trim(),
        role: data.user.role,
      };

      localStorage.setItem("elan-customer-login", JSON.stringify(customer));

      window.dispatchEvent(new Event("customer-login-updated"));

      const destination = location.state?.from || "/customer-dashboard";

      navigate(destination, { replace: true });
    } catch (err) {
      console.error("Customer Signup Error:", err);

      setError(err.message || "Something went wrong. Please try again.");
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

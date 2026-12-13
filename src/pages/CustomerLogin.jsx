import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function CustomerLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();

    const customers = JSON.parse(
      localStorage.getItem("elan-customers") || "[]",
    );

    const customer = customers.find(
      (item) =>
        item.email.toLowerCase() === email.toLowerCase() &&
        item.password === password,
    );

    if (customer) {
      localStorage.setItem(
        "elan-customer-login",
        JSON.stringify({
          id: customer.id,
          name: customer.name,
          email: customer.email,
        }),
      );

      // Navbar ko update karo
      window.dispatchEvent(new Event("customer-login-updated"));

      navigate("/customer-dashboard");
    } else {
      setError("Invalid email or password.");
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

        <button type="submit">Login</button>

        <p>
          Don't have an account? <Link to="/customer-signup">Sign Up</Link>
        </p>
      </form>

      <Link to="/" className="back-home">
        ← Back to Home
      </Link>
    </div>
  );
}

export default CustomerLogin;

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function CustomerSignup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleSignup = (e) => {
    e.preventDefault();

    const customers = JSON.parse(
      localStorage.getItem("elan-customers") || "[]",
    );

    const existingCustomer = customers.find(
      (customer) => customer.email.toLowerCase() === email.toLowerCase(),
    );

    if (existingCustomer) {
      setError("This email is already registered.");
      return;
    }

    const newCustomer = {
      id: Date.now(),
      name,
      email: email.toLowerCase(),
      phone,
      password,
      address: "",
      createdAt: new Date().toISOString(),
    };

    customers.push(newCustomer);

    localStorage.setItem("elan-customers", JSON.stringify(customers));

    localStorage.setItem(
      "elan-customer-login",
      JSON.stringify({
        id: newCustomer.id,
        name: newCustomer.name,
        email: newCustomer.email,
      }),
    );

    // Navbar ko update karo
    window.dispatchEvent(new Event("customer-login-updated"));

    navigate("/customer-dashboard");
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

        <button type="submit">Create Account</button>

        <p>
          Already have an account? <Link to="/customer-login">Login</Link>
        </p>
      </form>

      <Link to="/" className="back-home">
        ← Back to Home
      </Link>
    </div>
  );
}

export default CustomerSignup;

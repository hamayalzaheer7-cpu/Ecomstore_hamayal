import { useState } from "react";
import { User, Mail, Phone, Save } from "lucide-react";

function CustomerProfile() {
  const loggedInCustomer = JSON.parse(
    localStorage.getItem("elan-customer-login") || "{}",
  );

  const customers = JSON.parse(localStorage.getItem("elan-customers") || "[]");

  const existingCustomer = customers.find(
    (customer) => customer.id === loggedInCustomer.id,
  );

  const [profile, setProfile] = useState({
    name: existingCustomer?.name || loggedInCustomer.name || "",
    email: existingCustomer?.email || loggedInCustomer.email || "",
    phone: existingCustomer?.phone || "",
  });

  const [saved, setSaved] = useState(false);

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });

    setSaved(false);
  };

  const handleSave = (e) => {
    e.preventDefault();

    // Customers ka existing data get karo
    const updatedCustomers = JSON.parse(
      localStorage.getItem("elan-customers") || "[]",
    );

    // Current customer ka profile update karo
    const updatedList = updatedCustomers.map((customer) =>
      customer.id === loggedInCustomer.id
        ? { ...customer, ...profile }
        : customer,
    );

    // Updated customers save karo
    localStorage.setItem("elan-customers", JSON.stringify(updatedList));

    // Logged-in customer ki information bhi update karo
    localStorage.setItem(
      "elan-customer-login",
      JSON.stringify({
        ...loggedInCustomer,
        name: profile.name,
        email: profile.email,
      }),
    );

    setSaved(true);
  };

  return (
    <main className="admin-dashboard customer-profile-page">
      <div className="admin-dashboard-heading">
        <div>
          <p>ÉLAN STUDIO / MY ACCOUNT</p>
          <h1>My Profile</h1>
          <span>Manage your personal information.</span>
        </div>
        <User size={28} />
      </div>

      <form className="customer-profile-form" onSubmit={handleSave}>
        <div className="customer-profile-avatar">
          <User size={35} />
        </div>

        <h2>Personal Information</h2>
        <p>Update your account details below.</p>

        <label>Full Name</label>
        <div className="customer-profile-input">
          <User size={19} />
          <input
            type="text"
            name="name"
            value={profile.name}
            onChange={handleChange}
            placeholder="Enter your name"
            required
          />
        </div>

        <label>Email Address</label>
        <div className="customer-profile-input">
          <Mail size={19} />
          <input
            type="email"
            name="email"
            value={profile.email}
            onChange={handleChange}
            placeholder="Enter your email"
            required
          />
        </div>

        <label>Phone Number</label>
        <div className="customer-profile-input">
          <Phone size={19} />
          <input
            type="tel"
            name="phone"
            value={profile.phone}
            onChange={handleChange}
            placeholder="Enter your phone number"
          />
        </div>

        <button type="submit" className="customer-profile-save">
          <Save size={18} />
          Save Changes
        </button>

        {saved && (
          <p className="customer-profile-success">
            Profile updated successfully!
          </p>
        )}
      </form>
    </main>
  );
}

export default CustomerProfile;

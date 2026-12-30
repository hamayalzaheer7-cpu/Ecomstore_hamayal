import { useState } from "react";
import { User, Mail, Phone, Save, ShieldCheck } from "lucide-react";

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

    const updatedCustomers = JSON.parse(
      localStorage.getItem("elan-customers") || "[]",
    );

    const updatedList = updatedCustomers.map((customer) =>
      customer.id === loggedInCustomer.id
        ? { ...customer, ...profile }
        : customer,
    );

    localStorage.setItem("elan-customers", JSON.stringify(updatedList));

    localStorage.setItem(
      "elan-customer-login",
      JSON.stringify({
        ...loggedInCustomer,
        name: profile.name,
        email: profile.email,
      }),
    );

    window.dispatchEvent(new Event("customer-login-updated"));
    setSaved(true);
  };

  return (
    <main className="customer-profile-page">
      <section className="customer-profile-banner">
        <div>
          <span className="customer-profile-eyebrow">
            MY ACCOUNT / PERSONAL DETAILS
          </span>
          <h1>My Profile</h1>
          <p>Keep your personal information up to date.</p>
        </div>

        <div className="customer-profile-banner-icon">
          <User size={32} />
        </div>
      </section>

      <section className="customer-profile-content">
        <div className="customer-profile-intro">
          <div className="customer-profile-intro-icon">
            <ShieldCheck size={22} />
          </div>
          <div>
            <h2>Personal Information</h2>
            <p>Manage your account details in one place.</p>
          </div>
        </div>

        <form className="customer-profile-form" onSubmit={handleSave}>
          <div className="customer-profile-avatar">
            {profile.name ? (
              profile.name.charAt(0).toUpperCase()
            ) : (
              <User size={32} />
            )}
          </div>

          <div className="customer-profile-fields">
            <div className="customer-profile-field">
              <label htmlFor="profile-name">Full Name</label>
              <div className="customer-profile-input">
                <User size={19} />
                <input
                  id="profile-name"
                  type="text"
                  name="name"
                  value={profile.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                />
              </div>
            </div>

            <div className="customer-profile-field">
              <label htmlFor="profile-email">Email Address</label>
              <div className="customer-profile-input">
                <Mail size={19} />
                <input
                  id="profile-email"
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={handleChange}
                  placeholder="Enter your email address"
                  required
                />
              </div>
            </div>

            <div className="customer-profile-field">
              <label htmlFor="profile-phone">Phone Number</label>
              <div className="customer-profile-input">
                <Phone size={19} />
                <input
                  id="profile-phone"
                  type="tel"
                  name="phone"
                  value={profile.phone}
                  onChange={handleChange}
                  placeholder="Enter your phone number"
                />
              </div>
            </div>
          </div>

          <div className="customer-profile-form-footer">
            <p>
              <ShieldCheck size={16} />
              Your information is stored with your account.
            </p>

            <button type="submit" className="customer-profile-save">
              <Save size={18} />
              Save Changes
            </button>
          </div>

          {saved && (
            <p className="customer-profile-success">
              <ShieldCheck size={18} />
              Profile updated successfully!
            </p>
          )}
        </form>
      </section>
    </main>
  );
}

export default CustomerProfile;

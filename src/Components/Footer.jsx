import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

function Footer() {
  const [settings, setSettings] = useState(() =>
    JSON.parse(localStorage.getItem("elan-settings") || "{}"),
  );

  useEffect(() => {
    const updateSettings = () => {
      setSettings(JSON.parse(localStorage.getItem("elan-settings") || "{}"));
    };

    window.addEventListener("elan-settings-updated", updateSettings);

    return () => {
      window.removeEventListener("elan-settings-updated", updateSettings);
    };
  }, []);

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <h2>
            {settings.storeName || "ELAN STUDIO"}
            <span>.</span>
          </h2>

          <p>
            Discover your style with {settings.storeName || "ELAN STUDIO"}.
            Fashion made for every moment.
          </p>

          <div className="social-icons">
            <a href="#instagram">Instagram</a>
          </div>
        </div>

        <div className="footer-links">
          <h3>Explore</h3>
          <Link to="/">Home</Link>
          <Link to="/new-arrivals">New Arrivals</Link>
          <a href="/#collections">Collections</a>
          <Link to="/about">About Us</Link>
        </div>

        <div className="footer-links">
          <h3>Customer Care</h3>
          <Link to="/contact">Contact Us</Link>
          <a href="/#shipping">Shipping Policy</a>
          <a href="/#returns">Returns & Exchange</a>
          <a href="/#privacy">Privacy Policy</a>
        </div>

        <div className="footer-contact">
          <h3>Contact</h3>
          <p>✉ {settings.email || "Email not available"}</p>
          <p>☎ {settings.phone || "Phone not available"}</p>
          <p>⌖ {settings.address || "Address not available"}</p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>
          © 2026 {settings.storeName || "ELAN STUDIO"}. All Rights Reserved.
        </p>
        <p>Designed with love ♡</p>
      </div>
    </footer>
  );
}

export default Footer;

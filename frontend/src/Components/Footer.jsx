import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

function Footer() {
  const [settings, setSettings] = useState({
    storeName: "ÉLAN STUDIO",
    email: "",
    phone: "",
    address: "",
  });

  // Get latest store settings from MongoDB API
  useEffect(() => {
    const fetchStoreSettings = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/settings");

        if (!response.ok) {
          throw new Error("Unable to fetch store settings.");
        }

        const result = await response.json();

        const allSettings = Array.isArray(result)
          ? result
          : result.settings || [result];

        const storeSettings = allSettings.find(
          (item) =>
            item.id === "storeSettings" ||
            item.key === "storeSettings" ||
            item._id === "storeSettings",
        );

        if (storeSettings) {
          setSettings((previous) => ({
            ...previous,
            ...storeSettings,
          }));
        }
      } catch (error) {
        console.error("Footer settings error:", error);
      }
    };

    fetchStoreSettings();
  }, []);

  const brandName = settings.storeName?.trim() || "ÉLAN STUDIO";

  return (
    <footer className="footer">
      <div className="footer-container">
        {/* BRAND INFORMATION */}
        <div className="footer-brand">
          <h2>
            {brandName}
            <span>.</span>
          </h2>

          <p>
            Discover your style with {brandName}. Fashion made for every moment.
          </p>

          <div className="social-icons">
            <a href="#instagram">Instagram</a>
          </div>
        </div>

        {/* EXPLORE */}
        <div className="footer-links">
          <h3>Explore</h3>

          <Link to="/">Home</Link>
          <Link to="/new-arrivals">New Arrivals</Link>
          <a href="/#collections">Collections</a>
          <Link to="/about">About Us</Link>
        </div>

        {/* CUSTOMER CARE */}
        <div className="footer-links">
          <h3>Customer Care</h3>

          <Link to="/contact">Contact Us</Link>
          <a href="/#shipping">Shipping Policy</a>
          <a href="/#returns">Returns & Exchange</a>
          <a href="/#privacy">Privacy Policy</a>
        </div>

        {/* CONTACT INFORMATION */}
        <div className="footer-contact">
          <h3>Contact</h3>

          <p>✉ {settings.email || "Email not available"}</p>
          <p>☎ {settings.phone || "Phone not available"}</p>
          <p>⌖ {settings.address || "Address not available"}</p>
        </div>
      </div>

      {/* COPYRIGHT */}
      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} {brandName}. All Rights Reserved.
        </p>

        <p>Designed with love ♡</p>
      </div>
    </footer>
  );
}

export default Footer;

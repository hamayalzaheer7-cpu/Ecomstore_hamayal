import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Search,
  ShoppingBag,
  Heart,
  ClipboardList,
  ShieldCheck,
  Menu,
  X,
  UserRound,
  LogOut,
  LayoutDashboard,
  ArrowRight,
} from "lucide-react";

import { useCart } from "./CartContext";

function Navbar() {
  const { cart, wishlist } = useCart();

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [accountOpen, setAccountOpen] = useState(false);

  const [customer, setCustomer] = useState(() =>
    JSON.parse(localStorage.getItem("elan-customer-login") || "null"),
  );

  const [settings, setSettings] = useState({
    storeName: "ÉLAN STUDIO",
  });

  const navigate = useNavigate();

  const brandName = settings.storeName?.trim() || "ÉLAN STUDIO";

  // Load store settings from MongoDB API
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
          setSettings(storeSettings);
        }
      } catch (error) {
        console.error("Navbar settings error:", error);
      }
    };

    fetchStoreSettings();
  }, []);

  // Update customer information after login/logout
  useEffect(() => {
    const updateCustomer = () => {
      setCustomer(
        JSON.parse(localStorage.getItem("elan-customer-login") || "null"),
      );
    };

    window.addEventListener("storage", updateCustomer);
    window.addEventListener("customer-login-updated", updateCustomer);

    return () => {
      window.removeEventListener("storage", updateCustomer);
      window.removeEventListener("customer-login-updated", updateCustomer);
    };
  }, []);

  // Update browser tab title
  useEffect(() => {
    document.title = brandName;
  }, [brandName]);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const wishlistCount = wishlist.length;

  const closeMenu = () => {
    setMenuOpen(false);
    setAccountOpen(false);
  };

  // Search products
  const handleSearch = (e) => {
    e.preventDefault();

    if (searchText.trim()) {
      navigate(`/new-arrivals?search=${encodeURIComponent(searchText)}`);

      setSearchOpen(false);
      setSearchText("");
      closeMenu();
    }
  };

  // Logout using MongoDB JWT authentication
  const handleLogout = () => {
    localStorage.removeItem("elan-customer-login");
    localStorage.removeItem("elan-customer-token");

    setCustomer(null);
    setAccountOpen(false);
    setMenuOpen(false);

    window.dispatchEvent(new Event("customer-login-updated"));

    navigate("/");
  };

  return (
    <header className="navbar customer-navbar">
      <div className="nav-container customer-nav-container">
        {/* BRAND */}
        <Link to="/" className="logo customer-navbar-logo" onClick={closeMenu}>
          {brandName}
          <span className="customer-logo-dot">.</span>
        </Link>

        {/* NAVIGATION */}
        <nav
          className={`nav-links customer-nav-links ${menuOpen ? "active" : ""}`}
        >
          <Link to="/" onClick={closeMenu}>
            Home
          </Link>

          <Link to="/new-arrivals" onClick={closeMenu}>
            New Arrivals
          </Link>

          <a href="/#collections" onClick={closeMenu}>
            Collections
          </a>

          <Link to="/about" onClick={closeMenu}>
            About
          </Link>

          <Link to="/contact" onClick={closeMenu}>
            Contact
          </Link>

          {customer && (
            <Link
              to="/customer-dashboard"
              className="customer-mobile-dashboard-link"
              onClick={closeMenu}
            >
              <LayoutDashboard size={17} />
              My Dashboard
            </Link>
          )}
        </nav>

        {/* ACTION ICONS */}
        <div className="nav-icons customer-nav-icons">
          <button
            className={`nav-icon customer-nav-icon ${searchOpen ? "active" : ""}`}
            title="Search Products"
            onClick={() => setSearchOpen(!searchOpen)}
          >
            {searchOpen ? <X size={20} /> : <Search size={20} />}
          </button>

          <Link
            to="/wishlist"
            className="nav-icon customer-nav-icon wishlist-nav"
            title="Wishlist"
          >
            <Heart size={20} />

            {wishlistCount > 0 && (
              <span className="nav-count">{wishlistCount}</span>
            )}
          </Link>

          <Link
            to="/my-orders"
            className="nav-icon customer-nav-icon"
            title="My Orders"
          >
            <ClipboardList size={20} />
          </Link>

          <Link
            to="/cart"
            className="nav-icon customer-nav-icon cart-nav"
            title="Shopping Bag"
          >
            <ShoppingBag size={20} />

            {cartCount > 0 && <span className="nav-count">{cartCount}</span>}
          </Link>

          {/* ACCOUNT */}
          <div className="nav-account-wrapper customer-account-wrapper">
            <button
              className={`nav-icon customer-nav-icon account-nav ${accountOpen ? "active" : ""}`}
              title="Customer Account"
              onClick={() => setAccountOpen(!accountOpen)}
            >
              <UserRound size={20} />
            </button>

            {accountOpen && (
              <div className="nav-account-dropdown customer-account-dropdown">
                {customer ? (
                  <>
                    <div className="nav-account-info customer-account-info">
                      <div className="customer-account-avatar">
                        {customer.name ? (
                          customer.name.charAt(0).toUpperCase()
                        ) : (
                          <UserRound size={20} />
                        )}
                      </div>

                      <div>
                        <strong>{customer.name}</strong>
                        <span>{customer.email}</span>
                      </div>
                    </div>

                    <Link to="/customer-dashboard" onClick={closeMenu}>
                      <LayoutDashboard size={17} />
                      My Dashboard
                    </Link>

                    <Link to="/customer-dashboard/profile" onClick={closeMenu}>
                      <UserRound size={17} />
                      My Profile
                    </Link>

                    <Link to="/customer-dashboard/orders" onClick={closeMenu}>
                      <ClipboardList size={17} />
                      My Orders
                    </Link>

                    <button onClick={handleLogout}>
                      <LogOut size={17} />
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <div className="nav-account-info">
                      <strong>Welcome!</strong>
                      <span>Login to your account</span>
                    </div>

                    <Link to="/customer-login" onClick={closeMenu}>
                      Login
                      <ArrowRight size={16} />
                    </Link>

                    <Link to="/customer-signup" onClick={closeMenu}>
                      Create Account
                      <ArrowRight size={16} />
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          {/* ADMIN */}
          <Link
            to="/admin"
            className="nav-icon admin-nav customer-nav-icon"
            title="Admin Panel"
          >
            <ShieldCheck size={20} />
          </Link>

          {/* MOBILE MENU */}
          <button
            className="mobile-menu-btn customer-mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* SEARCH PANEL */}
      {searchOpen && (
        <form
          className="navbar-search customer-navbar-search"
          onSubmit={handleSearch}
        >
          <Search size={19} />

          <input
            type="text"
            placeholder="Search your favourite products..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            autoFocus
          />

          <button type="submit">Search</button>
        </form>
      )}
    </header>
  );
}

export default Navbar;

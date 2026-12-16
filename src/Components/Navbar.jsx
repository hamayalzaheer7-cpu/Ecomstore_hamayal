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
} from "lucide-react";

import { useCart } from "./CartContext";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../Config/firebase";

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

  // Get store settings from Firebase
  useEffect(() => {
    const settingsRef = doc(db, "settings", "storeSettings");

    const unsubscribe = onSnapshot(
      settingsRef,
      (snapshot) => {
        if (snapshot.exists()) {
          setSettings(snapshot.data());
        }
      },
      (error) => {
        console.error("Navbar settings error:", error);
      },
    );

    return () => unsubscribe();
  }, []);

  // Update customer login information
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

  // Dynamic browser tab title
  useEffect(() => {
    document.title = brandName;
  }, [brandName]);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const wishlistCount = wishlist.length;

  const handleSearch = (e) => {
    e.preventDefault();

    if (searchText.trim()) {
      navigate(`/new-arrivals?search=${encodeURIComponent(searchText)}`);

      setSearchOpen(false);
      setSearchText("");
      setMenuOpen(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("elan-customer-login");

    setCustomer(null);
    setAccountOpen(false);

    navigate("/");
  };

  return (
    <header className="navbar">
      <div className="nav-container">
        {/* DYNAMIC BRAND NAME */}
        <Link to="/" className="logo">
          {brandName}
        </Link>

        <nav className={`nav-links ${menuOpen ? "active" : ""}`}>
          <Link to="/" onClick={() => setMenuOpen(false)}>
            Home
          </Link>

          <Link to="/new-arrivals" onClick={() => setMenuOpen(false)}>
            New Arrivals
          </Link>

          <a href="/#collections" onClick={() => setMenuOpen(false)}>
            Collections
          </a>

          <Link to="/about" onClick={() => setMenuOpen(false)}>
            About
          </Link>

          <Link to="/contact" onClick={() => setMenuOpen(false)}>
            Contact
          </Link>
        </nav>

        <div className="nav-icons">
          {/* SEARCH */}
          <button
            className="nav-icon"
            onClick={() => setSearchOpen(!searchOpen)}
          >
            <Search size={21} />
          </button>

          {/* WISHLIST */}
          <Link to="/wishlist" className="nav-icon wishlist-nav">
            <Heart size={21} />

            {wishlistCount > 0 && (
              <span className="nav-count">{wishlistCount}</span>
            )}
          </Link>

          {/* MY ORDERS */}
          <Link to="/my-orders" className="nav-icon">
            <ClipboardList size={21} />
          </Link>

          {/* CART */}
          <Link to="/cart" className="nav-icon cart-nav">
            <ShoppingBag size={21} />

            {cartCount > 0 && <span className="nav-count">{cartCount}</span>}
          </Link>

          {/* CUSTOMER ACCOUNT */}
          <div className="nav-account-wrapper">
            <button
              className="nav-icon account-nav"
              title="Customer Account"
              onClick={() => setAccountOpen(!accountOpen)}
            >
              <UserRound size={21} />
            </button>

            {accountOpen && (
              <div className="nav-account-dropdown">
                {customer ? (
                  <>
                    <div className="nav-account-info">
                      <strong>{customer.name}</strong>
                      <span>{customer.email}</span>
                    </div>

                    <Link
                      to="/customer-dashboard"
                      onClick={() => setAccountOpen(false)}
                    >
                      <LayoutDashboard size={17} />
                      My Dashboard
                    </Link>

                    <Link
                      to="/customer-dashboard/profile"
                      onClick={() => setAccountOpen(false)}
                    >
                      <UserRound size={17} />
                      My Profile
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

                    <Link
                      to="/customer-login"
                      onClick={() => setAccountOpen(false)}
                    >
                      Login
                    </Link>

                    <Link
                      to="/customer-signup"
                      onClick={() => setAccountOpen(false)}
                    >
                      Create Account
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          {/* ADMIN */}
          <Link to="/admin" className="nav-icon admin-nav" title="Admin Panel">
            <ShieldCheck size={21} />
          </Link>

          {/* MOBILE MENU */}
          <button
            className="mobile-menu-btn"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* SEARCH BAR */}
      {searchOpen && (
        <form className="navbar-search" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search products..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />

          <button type="submit">Search</button>
        </form>
      )}
    </header>
  );
}

export default Navbar;

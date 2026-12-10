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
} from "lucide-react";
import { useCart } from "./CartContext";

function Navbar() {
  const { cart, wishlist } = useCart();

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");

  const [settings, setSettings] = useState(() =>
    JSON.parse(localStorage.getItem("elan-settings") || "{}"),
  );

  const navigate = useNavigate();

  useEffect(() => {
    const updateSettings = () => {
      setSettings(JSON.parse(localStorage.getItem("elan-settings") || "{}"));
    };

    window.addEventListener("elan-settings-updated", updateSettings);

    return () => {
      window.removeEventListener("elan-settings-updated", updateSettings);
    };
  }, []);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const wishlistCount = wishlist.length;

  const handleSearch = (e) => {
    e.preventDefault();

    if (searchText.trim()) {
      navigate(`/new-arrivals?search=${encodeURIComponent(searchText)}`);
      setSearchOpen(false);
      setSearchText("");
    }
  };

  return (
    <header className="navbar">
      <div className="nav-container">
        <Link to="/" className="logo">
          {settings.storeName || "ÉLAN STUDIO"}.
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
          <button
            className="nav-icon"
            onClick={() => setSearchOpen(!searchOpen)}
          >
            <Search size={21} />
          </button>

          <Link to="/wishlist" className="nav-icon wishlist-nav">
            <Heart size={21} />
            {wishlistCount > 0 && (
              <span className="nav-count">{wishlistCount}</span>
            )}
          </Link>

          <Link to="/my-orders" className="nav-icon">
            <ClipboardList size={21} />
          </Link>

          <Link to="/cart" className="nav-icon cart-nav">
            <ShoppingBag size={21} />
            {cartCount > 0 && <span className="nav-count">{cartCount}</span>}
          </Link>

          <Link to="/admin" className="nav-icon admin-nav" title="Admin Panel">
            <ShieldCheck size={21} />
          </Link>

          <button
            className="mobile-menu-btn"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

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

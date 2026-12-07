import { useState } from "react";
import { Link } from "react-router-dom";
import { Search, ShoppingBag, User, Menu, X } from "lucide-react";
import { useCart } from "./CartContext";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { cart, wishlist } = useCart();

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <Link to="/" className="logo" onClick={closeMenu}>
        ÉLAN<span>.</span>
      </Link>

      <div className={`nav-links ${menuOpen ? "active" : ""}`}>
        <Link to="/" onClick={closeMenu}>
          Home
        </Link>

        <Link to="/new-arrivals" onClick={closeMenu}>
          New Arrivals
        </Link>

        <Link to="/#collections" onClick={closeMenu}>
          Collections
        </Link>

        <Link to="/#about" onClick={closeMenu}>
          About Us
        </Link>

        <Link to="/#contact" onClick={closeMenu}>
          Contact
        </Link>
      </div>

      <div className="nav-icons">
        <Link to="/new-arrivals" aria-label="Search">
          <Search />
        </Link>

        <button aria-label="Account">
          <User />
        </button>

        <Link to="/#wishlist" className="wishlist-icon">
          ♡<span className="wishlist-count">{wishlist.length}</span>
        </Link>

        <Link to="/cart" className="cart-icon">
          <ShoppingBag />
          <span className="cart-count">{cartCount}</span>
        </Link>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </div>
    </nav>
  );
}

export default Navbar;

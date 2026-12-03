import { useState } from "react";
import { Search, ShoppingBag, User, Menu, X } from "lucide-react";
import { useCart } from "./CartContext";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { cart, wishlist } = useCart();

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <nav className="navbar">
      <a href="/" className="logo">
        ÉLAN<span>.</span>
      </a>

      <div className={`nav-links ${menuOpen ? "active" : ""}`}>
        <a href="/" onClick={() => setMenuOpen(false)}>
          Home
        </a>
        <a href="#new-arrivals" onClick={() => setMenuOpen(false)}>
          New Arrivals
        </a>
        <a href="#collections" onClick={() => setMenuOpen(false)}>
          Collections
        </a>
        <a href="#about" onClick={() => setMenuOpen(false)}>
          About Us
        </a>
        <a href="#contact" onClick={() => setMenuOpen(false)}>
          Contact
        </a>
      </div>

      <div className="nav-icons">
        <a href="#product-search" aria-label="Search">
          <Search />
        </a>

        <button aria-label="Account">
          <User />
        </button>

        <a href="#wishlist" className="wishlist-icon">
          ♡<span className="wishlist-count">{wishlist.length}</span>
        </a>

        <a href="#shopping-cart" className="cart-icon">
          <ShoppingBag />
          <span className="cart-count">{cartCount}</span>
        </a>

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

import { useState } from "react";
import { Search, ShoppingBag, User, Menu, X } from "lucide-react";

// Navbar component
function Navbar() {
  // Stores the mobile menu state (initially closed)
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="navbar">
      {/* Website Logo */}
      <a href="/" className="logo">
        ELAN<span>.</span>
      </a>

      {/* Navigation Links */}
      {/* Adds active class when the mobile menu is open */}
      <div className={`nav-links ${menuOpen ? "active" : ""}`}>
        <a href="/">Home</a>
        <a href="#new-arrivals">New Arrivals</a>
        <a href="#collections">Collections</a>
        <a href="#about">About Us</a>
        <a href="#contact">Contact</a>
      </div>

      {/* Navbar Icons */}
      <div className="nav-icons">
        {/* Search Button */}
        <button aria-label="Search">
          <Search />
        </button>

        {/* Account Button */}
        <button aria-label="Account">
          <User />
        </button>

        {/* Shopping Bag Button */}
        <button aria-label="Shopping bag">
          <ShoppingBag />
        </button>

        {/* Mobile Menu Toggle Button */}
        <button
          className="menu-toggle"
          // Toggles the menu between open and closed
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {/* Shows X when open and Menu when closed */}
          {menuOpen ? <X /> : <Menu />}
        </button>
      </div>
    </nav>
  );
}

// Exports the component for use in other files
export default Navbar;

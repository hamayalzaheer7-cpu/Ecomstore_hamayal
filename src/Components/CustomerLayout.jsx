import { useState } from "react";
import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  User,
  ShoppingBag,
  Heart,
  MapPin,
  Settings,
  Menu,
  X,
  LogOut,
} from "lucide-react";

// Firebase import
import { signOut } from "firebase/auth";
import { auth } from "../Config/firebase";

function CustomerLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const customer = JSON.parse(
    localStorage.getItem("elan-customer-login") || "{}",
  );

  const menuItems = [
    {
      name: "Dashboard",
      path: "/customer-dashboard",
      icon: LayoutDashboard,
      end: true,
    },
    { name: "My Profile", path: "/customer-dashboard/profile", icon: User },
    {
      name: "My Orders",
      path: "/customer-dashboard/orders",
      icon: ShoppingBag,
    },
    { name: "My Wishlist", path: "/customer-dashboard/wishlist", icon: Heart },
    {
      name: "My Addresses",
      path: "/customer-dashboard/addresses",
      icon: MapPin,
    },
    { name: "Settings", path: "/customer-dashboard/settings", icon: Settings },
  ];

  // Firebase Logout
  const handleLogout = async () => {
    try {
      await signOut(auth);

      localStorage.removeItem("elan-customer-login");

      window.dispatchEvent(new Event("customer-login-updated"));

      navigate("/", { replace: true });
    } catch (error) {
      console.log("Logout Error:", error);
      alert("Logout failed. Please try again.");
    }
  };

  return (
    <div className="admin-layout customer-layout">
      <aside
        className={`admin-sidebar ${menuOpen ? "admin-sidebar-open" : ""}`}
      >
        <div className="admin-logo">
          <h2>
            ELAN<span>.</span>
          </h2>
          <p>CUSTOMER PANEL</p>
        </div>

        <p className="admin-menu-title">MY ACCOUNT</p>

        <nav className="admin-navigation">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                to={item.path}
                end={item.end || false}
                key={item.name}
                className={({ isActive }) =>
                  isActive ? "admin-nav-link active" : "admin-nav-link"
                }
                onClick={() => setMenuOpen(false)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <span>ÉLAN STUDIO</span>
          <p>Welcome, {customer.name || "Customer"}</p>
        </div>
      </aside>

      <div className="admin-layout-main">
        <header className="admin-topbar">
          <button
            className="admin-menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle customer menu"
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>

          <div>
            <p>ELAN STUDIO CUSTOMER</p>
            <h2>My Account</h2>
          </div>

          <div className="admin-topbar-actions">
            <Link to="/" className="admin-store-link">
              Visit Store ↗
            </Link>

            <button className="admin-logout-btn" onClick={handleLogout}>
              <LogOut size={17} />
              Logout
            </button>
          </div>
        </header>

        <Outlet />
      </div>
    </div>
  );
}

export default CustomerLayout;

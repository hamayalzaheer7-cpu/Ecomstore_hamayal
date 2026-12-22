import { useEffect, useState } from "react";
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
  Store,
  ChevronRight,
} from "lucide-react";

import { signOut } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../Config/firebase";

function CustomerLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [storeName, setStoreName] = useState("ÉLAN STUDIO");
  const navigate = useNavigate();

  const customer = JSON.parse(
    localStorage.getItem("elan-customer-login") || "{}",
  );

  useEffect(() => {
    const unsubscribe = onSnapshot(
      doc(db, "settings", "storeSettings"),
      (snapshot) => {
        if (snapshot.exists()) {
          setStoreName(snapshot.data().storeName || "ÉLAN STUDIO");
        }
      },
      (error) => console.error("Store settings error:", error),
    );

    return () => unsubscribe();
  }, []);

  const menuItems = [
    {
      name: "Overview",
      path: "/customer-dashboard",
      icon: LayoutDashboard,
      end: true,
    },
    {
      name: "My Profile",
      path: "/customer-dashboard/profile",
      icon: User,
    },
    {
      name: "My Orders",
      path: "/customer-dashboard/orders",
      icon: ShoppingBag,
    },
    {
      name: "My Wishlist",
      path: "/customer-dashboard/wishlist",
      icon: Heart,
    },
    {
      name: "My Addresses",
      path: "/customer-dashboard/addresses",
      icon: MapPin,
    },
    {
      name: "Settings",
      path: "/customer-dashboard/settings",
      icon: Settings,
    },
  ];

  const handleLogout = async () => {
    try {
      await signOut(auth);

      localStorage.removeItem("elan-customer-login");
      window.dispatchEvent(new Event("customer-login-updated"));

      navigate("/", { replace: true });
    } catch (error) {
      console.error("Logout Error:", error);
      alert("Logout failed. Please try again.");
    }
  };

  return (
    <div className="admin-layout customer-layout">
      {menuOpen && (
        <div
          className="customer-sidebar-overlay"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside
        className={`admin-sidebar customer-sidebar ${
          menuOpen ? "customer-sidebar-open" : ""
        }`}
      >
        <div className="customer-sidebar-brand">
          <Link to="/" className="customer-sidebar-logo">
            {storeName}
          </Link>
          <span>YOUR PERSONAL SPACE</span>
        </div>

        <div className="customer-sidebar-user">
          <div className="customer-sidebar-avatar">
            {(customer.name || "C").charAt(0).toUpperCase()}
          </div>

          <div>
            <span>WELCOME BACK</span>
            <h3>{customer.name || "Customer"}</h3>
          </div>
        </div>

        <p className="admin-menu-title customer-menu-label">MY ACCOUNT</p>

        <nav className="admin-navigation customer-navigation">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                to={item.path}
                end={item.end || false}
                key={item.name}
                className={({ isActive }) =>
                  isActive
                    ? "admin-nav-link customer-nav-link active"
                    : "admin-nav-link customer-nav-link"
                }
                onClick={() => setMenuOpen(false)}
              >
                <Icon size={19} strokeWidth={1.8} />
                <span>{item.name}</span>
                <ChevronRight className="customer-nav-arrow" size={15} />
              </NavLink>
            );
          })}
        </nav>

        <div className="customer-sidebar-bottom">
          <div className="customer-sidebar-help">
            <span>NEED ASSISTANCE?</span>
            <Link to="/contact" onClick={() => setMenuOpen(false)}>
              Contact our team <ChevronRight size={14} />
            </Link>
          </div>

          <button className="customer-sidebar-logout" onClick={handleLogout}>
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="admin-layout-main customer-layout-main">
        <header className="admin-topbar customer-topbar">
          <div className="customer-topbar-left">
            <button
              className="admin-menu-toggle customer-menu-toggle"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle customer menu"
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            <div>
              <span className="customer-topbar-label">
                {storeName.toUpperCase()} / MY ACCOUNT
              </span>
              <h2>Customer Dashboard</h2>
            </div>
          </div>

          <div className="admin-topbar-actions customer-topbar-actions">
            <Link to="/" className="customer-visit-store">
              <Store size={17} />
              <span>Visit Store</span>
            </Link>

            <div className="customer-topbar-profile">
              <div className="customer-topbar-avatar">
                {(customer.name || "C").charAt(0).toUpperCase()}
              </div>
              <span>{customer.name || "Customer"}</span>
            </div>
          </div>
        </header>

        <div className="customer-layout-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default CustomerLayout;

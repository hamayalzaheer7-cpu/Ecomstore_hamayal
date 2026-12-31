import { useState, useEffect } from "react";
import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  Package,
  Layers,
  Image,
  ShoppingBag,
  Users,
  Tag,
  Star,
  Settings,
  Menu,
  X,
  LogOut,
  Store,
  Sparkles,
  ChevronRight,
} from "lucide-react";

import "./AdminLayout.css";

function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [storeName, setStoreName] = useState("ÉLAN STUDIO");

  const navigate = useNavigate();

  // Load dynamic store name from MongoDB API
  useEffect(() => {
    const fetchStoreSettings = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/settings");

        if (!response.ok) {
          throw new Error("Unable to fetch store settings.");
        }

        const result = await response.json();

        const settings = Array.isArray(result)
          ? result
          : result.settings || [result];

        const storeSettings = settings.find(
          (item) =>
            item.id === "storeSettings" ||
            item.key === "storeSettings" ||
            item._id === "storeSettings",
        );

        if (storeSettings?.storeName?.trim()) {
          setStoreName(storeSettings.storeName.trim());
        }
      } catch (error) {
        console.error("Admin layout settings error:", error);
      }
    };

    fetchStoreSettings();
  }, []);

  const brandName = storeName.trim() || "ÉLAN STUDIO";

  const menuItems = [
    {
      name: "Dashboard",
      path: "/admin",
      icon: LayoutDashboard,
      end: true,
    },
    {
      name: "Products",
      path: "/admin/products",
      icon: Package,
    },
    {
      name: "Categories",
      path: "/admin/categories",
      icon: Layers,
    },
    {
      name: "Homepage Editor",
      path: "/admin/homepage",
      icon: Image,
    },
    {
      name: "Orders",
      path: "/admin/orders",
      icon: ShoppingBag,
    },
    {
      name: "Customers",
      path: "/admin/customers",
      icon: Users,
    },
    {
      name: "Discounts",
      path: "/admin/discounts",
      icon: Tag,
    },
    {
      name: "Reviews",
      path: "/admin/reviews",
      icon: Star,
    },
    {
      name: "Settings",
      path: "/admin/settings",
      icon: Settings,
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("elan-admin-login");
    localStorage.removeItem("elan-admin-token");

    navigate("/", { replace: true });
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <div className="admin-layout">
      {menuOpen && (
        <div className="admin-sidebar-overlay" onClick={closeMenu} />
      )}

      {/* SIDEBAR */}
      <aside
        className={`admin-sidebar ${menuOpen ? "admin-sidebar-open" : ""}`}
      >
        <div className="admin-logo">
          <div className="admin-logo-icon">
            <Sparkles size={20} strokeWidth={1.7} />
          </div>

          <h2>{brandName}</h2>

          <p>ADMIN PANEL</p>
        </div>

        <div className="admin-sidebar-divider" />

        <div className="admin-menu-heading">
          <span>MAIN MENU</span>
          <span className="admin-menu-dot" />
        </div>

        <nav className="admin-navigation">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                to={item.path}
                end={item.end || false}
                key={item.name}
                onClick={closeMenu}
                className={({ isActive }) =>
                  isActive ? "admin-nav-link active" : "admin-nav-link"
                }
              >
                <span className="admin-nav-icon">
                  <Icon size={19} strokeWidth={1.8} />
                </span>

                <span className="admin-nav-text">{item.name}</span>

                <ChevronRight className="admin-nav-arrow" size={16} />
              </NavLink>
            );
          })}
        </nav>

        {/* SIDEBAR FOOTER */}
        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-brand">
            <div className="admin-sidebar-brand-icon">
              <Store size={18} />
            </div>

            <div className="admin-sidebar-brand-text">
              <span>{brandName}</span>
              <p>Store Management</p>
            </div>
          </div>

          <div className="admin-sidebar-version">
            <span className="admin-online-dot" />
            Admin Workspace
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="admin-layout-main">
        {/* TOPBAR */}
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-menu-toggle"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle admin menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>

            <div className="admin-topbar-heading">
              <p>{brandName} / ADMINISTRATION</p>
              <h2>Store Management</h2>
            </div>
          </div>

          <div className="admin-topbar-actions">
            <Link to="/" className="admin-store-link">
              <Store size={17} />
              <span>View Store</span>
            </Link>

            <button
              type="button"
              className="admin-logout-btn"
              onClick={handleLogout}
            >
              <LogOut size={17} />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="admin-page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;

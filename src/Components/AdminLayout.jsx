import { useState } from "react";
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
} from "lucide-react";

import "./AdminLayout.css";

function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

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
    navigate("/", { replace: true });
  };

  return (
    <div className="admin-layout">
      {menuOpen && (
        <div
          className="admin-sidebar-overlay"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside
        className={`admin-sidebar ${menuOpen ? "admin-sidebar-open" : ""}`}
      >
        <div className="admin-logo">
          <div className="admin-logo-icon">
            <Sparkles size={19} />
          </div>

          <h2>
            ÉLAN<span>.</span>
          </h2>

          <p>ADMINISTRATION</p>
        </div>

        <div className="admin-sidebar-divider" />

        <p className="admin-menu-title">WORKSPACE</p>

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
                <span className="admin-nav-icon">
                  <Icon size={19} strokeWidth={1.8} />
                </span>

                <span>{item.name}</span>

                <span className="admin-nav-arrow">›</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-brand">
            <div className="admin-sidebar-brand-icon">
              <Store size={17} />
            </div>

            <div>
              <span>ÉLAN STUDIO</span>
              <p>Store Management</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="admin-layout-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              className="admin-menu-toggle"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle admin menu"
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            <div className="admin-topbar-heading">
              <p>ÉLAN STUDIO / ADMINISTRATION</p>
              <h2>Store Management</h2>
            </div>
          </div>

          <div className="admin-topbar-actions">
            <Link to="/" className="admin-store-link">
              <Store size={16} />
              <span>View Store</span>
            </Link>

            <button className="admin-logout-btn" onClick={handleLogout}>
              <LogOut size={17} />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main className="admin-page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;

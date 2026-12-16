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
} from "lucide-react";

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
      <aside
        className={`admin-sidebar ${menuOpen ? "admin-sidebar-open" : ""}`}
      >
        <div className="admin-logo">
          <h2>
            ELAN<span>.</span>
          </h2>
          <p>ADMIN PANEL</p>
        </div>

        <p className="admin-menu-title">MAIN MENU</p>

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
          <p>Store Management</p>
        </div>
      </aside>

      <div className="admin-layout-main">
        <header className="admin-topbar">
          <button
            className="admin-menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle admin menu"
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>

          <div>
            <p>ELAN STUDIO ADMIN</p>
            <h2>Store Management</h2>
          </div>

          <div className="admin-topbar-actions">
            <Link to="/" className="admin-store-link">
              View Store ↗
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

export default AdminLayout;

import { useState } from "react";
import { NavLink, Outlet, Link } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Image,
  ShoppingBag,
  Users,
  Tag,
  Star,
  Settings,
  Menu,
  X,
} from "lucide-react";

function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);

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
            <p>ÉLAN STUDIO ADMIN</p>
            <h2>Store Management</h2>
          </div>

          <Link to="/" className="admin-store-link">
            View Store ↗
          </Link>
        </header>

        <Outlet />
      </div>
    </div>
  );
}

export default AdminLayout;

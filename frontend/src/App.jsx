import { useEffect, useState } from "react";
import { Routes, Route, useLocation, Navigate, Outlet } from "react-router-dom";

import Announcement from "./Components/Announcement";
import Navbar from "./Components/Navbar";
import Footer from "./Components/Footer";
import { CartProvider } from "./Components/CartContext";

import AdminLayout from "./Components/AdminLayout";
import CustomerLayout from "./Components/CustomerLayout";

// Store Pages
import Home from "./pages/Home";
import NewArrivals from "./pages/NewArrivals";
import Cart from "./pages/Cart";
import Contact from "./pages/Contact";
import ProductDetails from "./pages/ProductDetails";
import Wishlist from "./pages/Wishlist";
import MyOrdersPage from "./pages/MyOrdersPage";
import About from "./pages/About";
import OrderTracking from "./pages/OrderTracking";

// Customer Pages
import CustomerLogin from "./pages/CustomerLogin";
import CustomerSignup from "./pages/CustomerSignup";
import CustomerDashboard from "./pages/CustomerDashboard";
import CustomerProfile from "./pages/CustomerProfile";
import CustomerOrders from "./pages/CustomerOrders";
import CustomerWishlist from "./pages/CustomerWishlist";
import CustomerAddresses from "./pages/CustomerAddresses";
import CustomerSettings from "./pages/CustomerSettings";

// Admin Pages
import AdminLogin from "./pages/AdminLogin";
import AdminProducts from "./pages/AdminProducts";
import AdminCategories from "./pages/AdminCategories";
import AdminDashboard from "./pages/AdminDashboard";
import AdminHomepageEditor from "./pages/AdminHomepageEditor";
import AdminOrders from "./pages/AdminOrders";
import AdminCustomers from "./pages/AdminCustomers";
import AdminDiscounts from "./pages/AdminDiscounts";
import AdminReviews from "./pages/AdminReviews";
import AdminSettings from "./pages/AdminSettings";

// Backend API URL
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// COMMON PROTECTED ROUTE
function ProtectedRoute({ requiredRole }) {
  const [access, setAccess] = useState("checking");

  useEffect(() => {
    let active = true;

    const verifyAccess = async () => {
      const tokenKey =
        requiredRole === "admin" ? "elan-admin-token" : "elan-customer-token";

      const token = localStorage.getItem(tokenKey);

      if (!token) {
        if (active) {
          setAccess("unauthenticated");
        }
        return;
      }

      try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok || data.user?.role !== requiredRole) {
          localStorage.removeItem(tokenKey);

          if (active) {
            setAccess("denied");
          }
          return;
        }

        if (active) {
          setAccess("allowed");
        }
      } catch (error) {
        console.error("Route Protection Error:", error);

        if (active) {
          setAccess("error");
        }
      }
    };

    verifyAccess();

    return () => {
      active = false;
    };
  }, [requiredRole]);

  if (access === "checking") {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        Checking account...
      </div>
    );
  }

  if (access === "error") {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        Unable to verify your account. Please refresh the page.
      </div>
    );
  }

  if (access !== "allowed") {
    const loginPage =
      requiredRole === "admin" ? "/admin-login" : "/customer-login";

    return <Navigate to={loginPage} replace />;
  }

  return <Outlet />;
}

function App() {
  const location = useLocation();

  const isAdmin =
    location.pathname.startsWith("/admin") ||
    location.pathname === "/admin-login";

  const isCustomerAuth =
    location.pathname === "/customer-login" ||
    location.pathname === "/customer-signup";

  const hideStoreLayout = isAdmin || isCustomerAuth;

  return (
    <CartProvider>
      {!hideStoreLayout && <Announcement />}
      {!hideStoreLayout && <Navbar />}

      <Routes>
        {/* CUSTOMER LOGIN & SIGNUP */}
        <Route path="/customer-login" element={<CustomerLogin />} />

        <Route path="/customer-signup" element={<CustomerSignup />} />

        {/* CUSTOMER DASHBOARD */}
        <Route element={<ProtectedRoute requiredRole="customer" />}>
          <Route path="/customer-dashboard" element={<CustomerLayout />}>
            <Route index element={<CustomerDashboard />} />
            <Route path="profile" element={<CustomerProfile />} />
            <Route path="orders" element={<CustomerOrders />} />
            <Route path="wishlist" element={<CustomerWishlist />} />
            <Route path="addresses" element={<CustomerAddresses />} />
            <Route path="settings" element={<CustomerSettings />} />
          </Route>
        </Route>

        {/* PUBLIC STORE PAGES */}
        <Route path="/" element={<Home />} />
        <Route path="/new-arrivals" element={<NewArrivals />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/my-orders" element={<MyOrdersPage />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/about" element={<About />} />
        <Route path="/track-order/:orderId" element={<OrderTracking />} />

        {/* ADMIN LOGIN */}
        <Route path="/admin-login" element={<AdminLogin />} />

        {/* ADMIN DASHBOARD */}
        <Route element={<ProtectedRoute requiredRole="admin" />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="homepage" element={<AdminHomepageEditor />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="customers" element={<AdminCustomers />} />
            <Route path="discounts" element={<AdminDiscounts />} />
            <Route path="reviews" element={<AdminReviews />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
        </Route>
      </Routes>

      {!hideStoreLayout && <Footer />}
    </CartProvider>
  );
}

export default App;

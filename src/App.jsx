import { Routes, Route, useLocation } from "react-router-dom";
import Announcement from "./Components/Announcement";
import Navbar from "./Components/Navbar";
import Footer from "./Components/Footer";
import { CartProvider } from "./Components/CartContext";
import AdminLayout from "./Components/AdminLayout";

import Home from "./pages/Home";
import NewArrivals from "./pages/NewArrivals";
import Cart from "./pages/Cart";
import ProductDetails from "./pages/ProductDetails";
import Wishlist from "./pages/Wishlist";
import MyOrdersPage from "./pages/MyOrdersPage";
import OrderTracking from "./pages/OrderTracking";

import AdminProducts from "./pages/AdminProducts";
import AdminDashboard from "./pages/AdminDashboard";
import AdminHomepageEditor from "./pages/AdminHomepageEditor";
import AdminOrders from "./pages/AdminOrders";
import AdminCustomers from "./pages/AdminCustomers";
import AdminDiscounts from "./pages/AdminDiscounts";
import AdminReviews from "./pages/AdminReviews";
import AdminSettings from "./pages/AdminSettings";

function App() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");

  return (
    <CartProvider>
      {!isAdmin && <Announcement />}
      {!isAdmin && <Navbar />}

      <Routes>
        {/* CUSTOMER PAGES */}
        <Route path="/" element={<Home />} />
        <Route path="/new-arrivals" element={<NewArrivals />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/my-orders" element={<MyOrdersPage />} />
        <Route path="/track-order/:orderId" element={<OrderTracking />} />

        {/* ADMIN PAGES */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="homepage" element={<AdminHomepageEditor />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="discounts" element={<AdminDiscounts />} />
          <Route path="reviews" element={<AdminReviews />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
      </Routes>

      {!isAdmin && <Footer />}
    </CartProvider>
  );
}

export default App;

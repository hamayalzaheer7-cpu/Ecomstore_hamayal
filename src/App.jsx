import { Routes, Route } from "react-router-dom";
import Announcement from "./Components/Announcement";
import Navbar from "./Components/Navbar";
import Footer from "./Components/Footer";
import Home from "./pages/Home";
import NewArrivals from "./pages/NewArrivals";
import Cart from "./pages/Cart";
import { CartProvider } from "./Components/CartContext";

function App() {
  return (
    <CartProvider>
      <Announcement />
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/new-arrivals" element={<NewArrivals />} />
        <Route path="/cart" element={<Cart />} />
      </Routes>

      <Footer />
    </CartProvider>
  );
}

export default App;

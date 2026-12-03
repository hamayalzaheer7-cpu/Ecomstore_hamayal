import Announcement from "./Components/Announcement";
import Navbar from "./Components/Navbar";
import Home from "./pages/Home";
import Footer from "./Components/Footer";
import { CartProvider } from "./Components/CartContext";

function App() {
  return (
    <CartProvider>
      <Announcement />
      <Navbar />
      <Home />
      <Footer />
    </CartProvider>
  );
}

export default App;

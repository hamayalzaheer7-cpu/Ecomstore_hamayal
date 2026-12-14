import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext();

// Current logged-in customer
const getCurrentCustomer = () => {
  return JSON.parse(localStorage.getItem("elan-customer-login") || "{}");
};

// Customer-wise cart load karo
const getCustomerCart = (customerId) => {
  if (!customerId) return [];

  const allCarts = JSON.parse(localStorage.getItem("elan-carts") || "{}");

  return allCarts[customerId] || [];
};

// Customer-wise wishlist load karo
const getCustomerWishlist = (customerId) => {
  if (!customerId) return [];

  const allWishlists = JSON.parse(
    localStorage.getItem("elan-wishlists") || "{}",
  );

  return allWishlists[customerId] || [];
};

export function CartProvider({ children }) {
  const [activeCustomerId, setActiveCustomerId] = useState(
    () => getCurrentCustomer().id || null,
  );

  // Current customer ka cart
  const [cart, setCart] = useState(() =>
    getCustomerCart(getCurrentCustomer().id),
  );

  // Current customer ki wishlist
  const [wishlist, setWishlist] = useState(() =>
    getCustomerWishlist(getCurrentCustomer().id),
  );

  // Login/logout par customer ka apna data load karo
  useEffect(() => {
    const updateCustomerData = () => {
      const customer = getCurrentCustomer();
      const customerId = customer.id || null;

      setActiveCustomerId(customerId);
      setCart(getCustomerCart(customerId));
      setWishlist(getCustomerWishlist(customerId));
    };

    window.addEventListener("customer-login-updated", updateCustomerData);

    return () => {
      window.removeEventListener("customer-login-updated", updateCustomerData);
    };
  }, []);

  // Current customer's cart save karo
  useEffect(() => {
    if (!activeCustomerId) return;

    const allCarts = JSON.parse(localStorage.getItem("elan-carts") || "{}");

    allCarts[activeCustomerId] = cart;

    localStorage.setItem("elan-carts", JSON.stringify(allCarts));
  }, [cart, activeCustomerId]);

  // Current customer's wishlist save karo
  useEffect(() => {
    if (!activeCustomerId) return;

    const allWishlists = JSON.parse(
      localStorage.getItem("elan-wishlists") || "{}",
    );

    allWishlists[activeCustomerId] = wishlist;

    localStorage.setItem("elan-wishlists", JSON.stringify(allWishlists));
  }, [wishlist, activeCustomerId]);

  // Add product to cart
  const addToCart = (product) => {
    setCart((previousCart) => {
      const existing = previousCart.find(
        (item) =>
          String(item.id) === String(product.id) &&
          (item.selectedSize || "") === (product.selectedSize || ""),
      );

      if (existing) {
        return previousCart.map((item) =>
          String(item.id) === String(product.id) &&
          (item.selectedSize || "") === (product.selectedSize || "")
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [...previousCart, { ...product, quantity: 1 }];
    });
  };

  // Update quantity
  const updateQuantity = (productId, quantity) => {
    if (quantity < 1) return;

    setCart((previousCart) =>
      previousCart.map((item) =>
        item.id === productId ? { ...item, quantity } : item,
      ),
    );
  };

  // Previous Home.jsx compatibility
  const changeQuantity = (productName, change) => {
    setCart((previousCart) =>
      previousCart
        .map((item) =>
          item.name === productName
            ? { ...item, quantity: item.quantity + change }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  // Remove cart product
  const removeFromCart = (productIdentifier) => {
    setCart((previousCart) =>
      previousCart.filter(
        (item) =>
          item.id !== productIdentifier && item.name !== productIdentifier,
      ),
    );
  };

  // Add or remove wishlist product
  const toggleWishlist = (product) => {
    setWishlist((previousWishlist) => {
      const exists = previousWishlist.some((item) => item.id === product.id);

      return exists
        ? previousWishlist.filter((item) => item.id !== product.id)
        : [...previousWishlist, product];
    });
  };

  // Remove wishlist product
  const removeFromWishlist = (productId) => {
    setWishlist((previousWishlist) =>
      previousWishlist.filter((item) => item.id !== productId),
    );
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        wishlist,
        addToCart,
        updateQuantity,
        changeQuantity,
        removeFromCart,
        toggleWishlist,
        removeFromWishlist,
        setCart,
        setWishlist,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}

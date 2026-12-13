import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext();

// Current customer ki wishlist load karo
const getCustomerWishlist = () => {
  const customer = JSON.parse(
    localStorage.getItem("elan-customer-login") || "{}",
  );

  if (!customer.id) return [];

  const allWishlists = JSON.parse(
    localStorage.getItem("elan-wishlists") || "{}",
  );

  return allWishlists[customer.id] || [];
};

export function CartProvider({ children }) {
  // Cart same rahega
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem("elan-cart");
    return saved ? JSON.parse(saved) : [];
  });

  // Customer-wise wishlist
  const [wishlist, setWishlist] = useState(getCustomerWishlist);

  // Login/logout par wishlist update karo
  useEffect(() => {
    const updateWishlist = () => {
      setWishlist(getCustomerWishlist());
    };

    window.addEventListener("customer-login-updated", updateWishlist);

    return () => {
      window.removeEventListener("customer-login-updated", updateWishlist);
    };
  }, []);

  // Save cart
  useEffect(() => {
    localStorage.setItem("elan-cart", JSON.stringify(cart));
  }, [cart]);

  // Save current customer's wishlist
  useEffect(() => {
    const customer = JSON.parse(
      localStorage.getItem("elan-customer-login") || "{}",
    );

    if (!customer.id) return;

    const allWishlists = JSON.parse(
      localStorage.getItem("elan-wishlists") || "{}",
    );

    allWishlists[customer.id] = wishlist;

    localStorage.setItem("elan-wishlists", JSON.stringify(allWishlists));
  }, [wishlist]);

  // Add product to cart
  const addToCart = (product) => {
    setCart((previousCart) => {
      const existing = previousCart.find((item) => item.id === product.id);

      if (existing) {
        return previousCart.map((item) =>
          item.id === product.id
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

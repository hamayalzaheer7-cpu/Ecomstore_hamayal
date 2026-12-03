import { createContext, useContext, useState } from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    return JSON.parse(localStorage.getItem("elanCart")) || [];
  });

  const [wishlist, setWishlist] = useState(() => {
    return JSON.parse(localStorage.getItem("elanWishlist")) || [];
  });

  function updateCart(newCart) {
    setCart(newCart);
    localStorage.setItem("elanCart", JSON.stringify(newCart));
  }

  function addToCart(product) {
    const existing = cart.find((item) => item.name === product.name);

    if (existing) {
      updateCart(
        cart.map((item) =>
          item.name === product.name
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        ),
      );
    } else {
      updateCart([...cart, { ...product, quantity: 1 }]);
    }
  }

  function changeQuantity(name, amount) {
    updateCart(
      cart
        .map((item) =>
          item.name === name
            ? { ...item, quantity: item.quantity + amount }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  function removeFromCart(name) {
    updateCart(cart.filter((item) => item.name !== name));
  }

  function toggleWishlist(product) {
    const exists = wishlist.some((item) => item.name === product.name);

    const updated = exists
      ? wishlist.filter((item) => item.name !== product.name)
      : [...wishlist, product];

    setWishlist(updated);
    localStorage.setItem("elanWishlist", JSON.stringify(updated));
  }

  return (
    <CartContext.Provider
      value={{
        cart,
        wishlist,
        addToCart,
        changeQuantity,
        removeFromCart,
        toggleWishlist,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}

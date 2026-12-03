import { createContext, useContext, useState } from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState(
    () => JSON.parse(localStorage.getItem("elanCart")) || [],
  );

  const [wishlist, setWishlist] = useState(
    () => JSON.parse(localStorage.getItem("elanWishlist")) || [],
  );

  // Update cart
  function updateCart(newCart) {
    setCart(newCart);
    localStorage.setItem("elanCart", JSON.stringify(newCart));
  }

  // Add product to cart
  function addToCart(product) {
    const existing = cart.find((item) => item.name === product.name);

    updateCart(
      existing
        ? cart.map((item) =>
            item.name === product.name
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          )
        : [...cart, { ...product, quantity: 1 }],
    );
  }

  // Change product quantity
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

  // Remove product
  function removeFromCart(name) {
    updateCart(cart.filter((item) => item.name !== name));
  }

  // Add or remove wishlist product
  function toggleWishlist(product) {
    const exists = wishlist.some((item) => item.name === product.name);

    const updatedWishlist = exists
      ? wishlist.filter((item) => item.name !== product.name)
      : [...wishlist, product];

    setWishlist(updatedWishlist);
    localStorage.setItem("elanWishlist", JSON.stringify(updatedWishlist));
  }

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        changeQuantity,
        removeFromCart,
        wishlist,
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

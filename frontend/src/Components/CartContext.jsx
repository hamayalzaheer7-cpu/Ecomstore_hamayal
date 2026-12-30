import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext();

// Current logged-in customer
const getCurrentCustomer = () => {
  return JSON.parse(localStorage.getItem("elan-customer-login") || "null");
};

// Customer-wise cart load
const getCustomerCart = (customerId) => {
  if (!customerId) return [];

  const allCarts = JSON.parse(localStorage.getItem("elan-carts") || "{}");

  return allCarts[customerId] || [];
};

// Customer-wise wishlist load
const getCustomerWishlist = (customerId) => {
  if (!customerId) return [];

  const allWishlists = JSON.parse(
    localStorage.getItem("elan-wishlists") || "{}",
  );

  return allWishlists[customerId] || [];
};

// Check whether two cart products are the same variant
const isSameCartItem = (item, product) => {
  return (
    String(item.id) === String(product.id) &&
    (item.selectedSize || "") === (product.selectedSize || "") &&
    (item.selectedColor || "") === (product.selectedColor || "")
  );
};

export function CartProvider({ children }) {
  const [activeCustomerId, setActiveCustomerId] = useState(
    () => getCurrentCustomer()?.id || null,
  );

  const [cart, setCart] = useState(() =>
    getCustomerCart(getCurrentCustomer()?.id),
  );

  const [wishlist, setWishlist] = useState(() =>
    getCustomerWishlist(getCurrentCustomer()?.id),
  );

  // Login/logout par customer ka data load karo
  useEffect(() => {
    const updateCustomerData = () => {
      const customer = getCurrentCustomer();
      const customerId = customer?.id || null;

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
    const customer = getCurrentCustomer();

    // Guest user ko login karwana hai
    if (!customer?.id) {
      alert("Please login first, then you can add products to your cart.");

      sessionStorage.setItem(
        "elan-redirect-after-login",
        window.location.pathname,
      );

      window.location.href = "/customer-login";

      return false;
    }

    setCart((previousCart) => {
      const existing = previousCart.find((item) =>
        isSameCartItem(item, product),
      );

      if (existing) {
        return previousCart.map((item) =>
          isSameCartItem(item, product)
            ? {
                ...item,
                quantity: (Number(item.quantity) || 1) + 1,
              }
            : item,
        );
      }

      return [
        ...previousCart,
        {
          ...product,
          quantity: 1,
        },
      ];
    });

    return true;
  };

  // Update quantity
  // Optional size and colour parameters variant-specific updates ke liye hain
  const updateQuantity = (productId, quantity, selectedSize, selectedColor) => {
    if (!getCurrentCustomer()?.id || quantity < 1) return;

    setCart((previousCart) =>
      previousCart.map((item) => {
        const matches =
          String(item.id) === String(productId) &&
          (selectedSize === undefined ||
            (item.selectedSize || "") === (selectedSize || "")) &&
          (selectedColor === undefined ||
            (item.selectedColor || "") === (selectedColor || ""));

        return matches ? { ...item, quantity } : item;
      }),
    );
  };

  // Previous Home.jsx compatibility
  const changeQuantity = (productName, change) => {
    if (!getCurrentCustomer()?.id) return;

    setCart((previousCart) =>
      previousCart
        .map((item) =>
          item.name === productName
            ? {
                ...item,
                quantity: item.quantity + change,
              }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  // Remove cart product
  // Optional size and colour parameters variant-specific removal ke liye hain
  const removeFromCart = (productIdentifier, selectedSize, selectedColor) => {
    if (!getCurrentCustomer()?.id) return;

    setCart((previousCart) =>
      previousCart.filter((item) => {
        const matchesIdentifier =
          String(item.id) === String(productIdentifier) ||
          item.name === productIdentifier;

        const matchesSize =
          selectedSize === undefined ||
          (item.selectedSize || "") === (selectedSize || "");

        const matchesColor =
          selectedColor === undefined ||
          (item.selectedColor || "") === (selectedColor || "");

        return !(matchesIdentifier && matchesSize && matchesColor);
      }),
    );
  };

  // Add or remove wishlist product
  const toggleWishlist = (product) => {
    if (!getCurrentCustomer()?.id) {
      alert("Please login first to use your wishlist.");

      sessionStorage.setItem(
        "elan-redirect-after-login",
        window.location.pathname,
      );

      window.location.href = "/customer-login";

      return false;
    }

    setWishlist((previousWishlist) => {
      const exists = previousWishlist.some(
        (item) => String(item.id) === String(product.id),
      );

      return exists
        ? previousWishlist.filter(
            (item) => String(item.id) !== String(product.id),
          )
        : [...previousWishlist, product];
    });

    return true;
  };

  // Remove wishlist product
  const removeFromWishlist = (productId) => {
    if (!getCurrentCustomer()?.id) return;

    setWishlist((previousWishlist) =>
      previousWishlist.filter((item) => String(item.id) !== String(productId)),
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

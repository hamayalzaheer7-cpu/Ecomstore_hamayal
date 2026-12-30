import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../Components/CartContext";
import Checkout from "../Components/Checkout";

function Cart() {
  const { cart, updateQuantity, removeFromCart, setCart } = useCart();

  const [showCheckout, setShowCheckout] = useState(false);

  const subtotal = cart.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.quantity || 0),
    0,
  );

  const shipping = subtotal >= 5000 ? 0 : 200;
  const total = subtotal + shipping;

  // Update specific product variant quantity
  const handleQuantityChange = (item, change) => {
    const newQuantity = Number(item.quantity) + change;

    if (newQuantity < 1) {
      removeFromCart(item.id, item.selectedSize, item.selectedColor);
      return;
    }

    updateQuantity(item.id, newQuantity, item.selectedSize, item.selectedColor);
  };

  // Remove specific product variant
  const handleRemove = (item) => {
    removeFromCart(item.id, item.selectedSize, item.selectedColor);
  };

  if (showCheckout) {
    return (
      <Checkout
        cart={cart}
        setCart={setCart}
        onBack={() => setShowCheckout(false)}
      />
    );
  }

  return (
    <main>
      <section className="cart-section" id="shopping-cart">
        <div className="section-heading">
          <p>YOUR SELECTED ITEMS</p>
          <h2>Shopping Cart</h2>
        </div>

        {cart.length === 0 ? (
          <div className="empty-message">
            <h3>Your shopping cart is empty.</h3>

            <Link to="/new-arrivals" className="continue-shopping">
              Explore New Arrivals
            </Link>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {cart.map((item, index) => (
                <div
                  className="cart-item"
                  key={`${item.id}-${item.selectedSize || "no-size"}-${item.selectedColor || "no-color"}-${index}`}
                >
                  <img src={item.image || item.images?.[0]} alt={item.name} />

                  <div className="cart-item-info">
                    <h3>{item.name}</h3>

                    <p>Rs. {Number(item.price).toLocaleString("en-PK")}</p>

                    {item.selectedSize && <p>Size: {item.selectedSize}</p>}

                    {item.selectedColor && <p>Colour: {item.selectedColor}</p>}

                    <div className="quantity-controls">
                      <button
                        onClick={() => handleQuantityChange(item, -1)}
                        disabled={item.quantity <= 1}
                      >
                        −
                      </button>

                      <span>{item.quantity}</span>

                      <button onClick={() => handleQuantityChange(item, 1)}>
                        +
                      </button>
                    </div>
                  </div>

                  <div className="cart-item-right">
                    <h4>
                      Rs.{" "}
                      {(
                        Number(item.price) * Number(item.quantity)
                      ).toLocaleString("en-PK")}
                    </h4>

                    <button
                      className="remove-cart-btn"
                      onClick={() => handleRemove(item)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-total">
              <p>Subtotal: Rs. {subtotal.toLocaleString("en-PK")}</p>

              <p>Shipping: {shipping === 0 ? "FREE" : `Rs. ${shipping}`}</p>

              <h3>Total: Rs. {total.toLocaleString("en-PK")}</h3>

              <button
                className="checkout-btn"
                onClick={() => setShowCheckout(true)}
              >
                Proceed to Checkout
              </button>

              <p>
                <Link to="/new-arrivals">Continue Shopping</Link>
              </p>
            </div>
          </>
        )}
      </section>
    </main>
  );
}

export default Cart;

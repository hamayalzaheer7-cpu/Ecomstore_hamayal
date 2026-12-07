import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../Components/CartContext";
import Checkout from "../Components/Checkout";
function Cart() {
  const { cart, changeQuantity, removeFromCart, setCart } = useCart();

  const [showCheckout, setShowCheckout] = useState(false);

  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  const shipping = subtotal >= 5000 ? 0 : 200;
  const total = subtotal + shipping;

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
              {cart.map((item) => (
                <div className="cart-item" key={item.id}>
                  <img src={item.image} alt={item.name} />

                  <div className="cart-item-info">
                    <h3>{item.name}</h3>
                    <p>Rs. {item.price.toLocaleString("en-PK")}</p>

                    <div className="quantity-controls">
                      <button onClick={() => changeQuantity(item.name, -1)}>
                        −
                      </button>

                      <span>{item.quantity}</span>

                      <button onClick={() => changeQuantity(item.name, 1)}>
                        +
                      </button>
                    </div>
                  </div>

                  <div className="cart-item-right">
                    <h4>
                      Rs. {(item.price * item.quantity).toLocaleString("en-PK")}
                    </h4>

                    <button
                      className="remove-cart-btn"
                      onClick={() => removeFromCart(item.name)}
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

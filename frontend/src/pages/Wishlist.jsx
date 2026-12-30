import { Link } from "react-router-dom";
import { useCart } from "../Components/CartContext";

function Wishlist() {
  const { wishlist, addToCart, toggleWishlist } = useCart();

  return (
    <main>
      <section className="wishlist-section">
        <div className="section-heading">
          <p>YOUR FAVOURITES</p>
          <h2>My Wishlist ♡</h2>
        </div>

        {wishlist.length === 0 ? (
          <div className="empty-message">
            <h3>Your wishlist is empty.</h3>
            <Link to="/new-arrivals" className="continue-shopping">
              Explore New Arrivals
            </Link>
          </div>
        ) : (
          <div className="wishlist-items">
            {wishlist.map((product) => (
              <div className="wishlist-card" key={product.id}>
                <img src={product.image} alt={product.name} />

                <div className="wishlist-info">
                  <p>{product.category}</p>
                  <h3>{product.name}</h3>
                  <h4>Rs. {product.price.toLocaleString("en-PK")}</h4>

                  <button
                    className="add-cart-btn"
                    onClick={() => addToCart(product)}
                  >
                    Add to Cart
                  </button>

                  <button
                    className="remove-wishlist-btn"
                    onClick={() => toggleWishlist(product)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default Wishlist;

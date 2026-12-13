import { Link } from "react-router-dom";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "../Components/CartContext";

function CustomerWishlist() {
  const { wishlist, toggleWishlist, addToCart } = useCart();

  return (
    <div className="customer-wishlist-page">
      <div className="customer-wishlist-heading">
        <div>
          <h1>My Wishlist</h1>
          <p>Your favorite fashion pieces, all in one place.</p>
        </div>

        <span>{wishlist.length} Items</span>
      </div>

      {wishlist.length === 0 ? (
        <div className="customer-wishlist-empty">
          <Heart size={45} />
          <h2>Your Wishlist is Empty</h2>
          <p>You haven't saved any products yet.</p>
          <Link to="/new-arrivals">Explore Products</Link>
        </div>
      ) : (
        <div className="customer-wishlist-grid">
          {wishlist.map((product) => (
            <div
              className="customer-wishlist-card"
              key={product.id || product.name}
            >
              <div className="customer-wishlist-image">
                <img src={product.image} alt={product.name} />

                <button
                  onClick={() => toggleWishlist(product)}
                  title="Remove from wishlist"
                >
                  <Trash2 size={17} />
                </button>
              </div>

              <div className="customer-wishlist-info">
                <h3>{product.name}</h3>

                <p>Rs. {Number(product.price || 0).toLocaleString("en-PK")}</p>

                <div className="customer-wishlist-actions">
                  <Link to={`/product/${product.id}`}>View Product</Link>

                  <button onClick={() => addToCart(product)}>
                    <ShoppingBag size={16} />
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default CustomerWishlist;

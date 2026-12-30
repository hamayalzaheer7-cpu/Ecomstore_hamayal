import { Link } from "react-router-dom";
import { Heart, ShoppingBag, Trash2, ArrowRight, Sparkles } from "lucide-react";

import { useCart } from "../Components/CartContext";

function CustomerWishlist() {
  const { wishlist = [], toggleWishlist, addToCart } = useCart();

  return (
    <div className="customer-wishlist-page">
      {/* Wishlist Header */}
      <section className="customer-wishlist-banner">
        <div>
          <span className="customer-wishlist-eyebrow">
            YOUR PERSONAL COLLECTION
          </span>

          <h1>My Wishlist</h1>

          <p>
            Keep your favorite fashion pieces close. Your handpicked styles are
            waiting for you.
          </p>

          <div className="customer-wishlist-total">
            <Heart size={16} />
            {wishlist.length} Saved {wishlist.length === 1 ? "Item" : "Items"}
          </div>
        </div>

        <div className="customer-wishlist-banner-icon">
          <Heart size={75} strokeWidth={1} />
        </div>
      </section>

      {/* Wishlist Products */}
      <section className="customer-wishlist-content">
        <div className="customer-wishlist-section-heading">
          <div>
            <span>YOUR FAVORITES</span>
            <h2>Saved Products</h2>
          </div>

          <Link to="/new-arrivals">
            Explore More
            <ArrowRight size={16} />
          </Link>
        </div>

        {wishlist.length === 0 ? (
          <div className="customer-wishlist-empty">
            <div className="customer-wishlist-empty-icon">
              <Heart size={35} />
            </div>

            <h2>Your Wishlist is Empty</h2>

            <p>
              You haven't saved any products yet. Discover something beautiful
              and add it to your collection.
            </p>

            <Link to="/new-arrivals">
              Explore Collection
              <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <div className="customer-wishlist-grid">
            {wishlist.map((product) => {
              const image =
                product.images?.[0] || product.image || "/placeholder.png";

              const price = Number(product.salePrice ?? product.price ?? 0);

              const originalPrice = Number(
                product.originalPrice ?? product.price ?? 0,
              );

              const hasDiscount = Number(product.discountPercent || 0) > 0;

              return (
                <article
                  className="customer-wishlist-card"
                  key={product.id || product.name}
                >
                  <div className="customer-wishlist-image">
                    <Link to={`/product/${product.id}`}>
                      <img
                        src={image}
                        alt={product.name || "Wishlist product"}
                      />
                    </Link>

                    {hasDiscount && (
                      <span className="customer-wishlist-sale">
                        {product.discountPercent}% OFF
                      </span>
                    )}

                    <button
                      className="customer-wishlist-remove"
                      onClick={() => toggleWishlist(product)}
                      title="Remove from wishlist"
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <div className="customer-wishlist-info">
                    <span className="customer-wishlist-product-label">
                      SAVED TO YOUR FAVORITES
                    </span>

                    <h3>{product.name}</h3>

                    <div className="customer-wishlist-price">
                      <strong>Rs. {price.toLocaleString("en-PK")}</strong>

                      {hasDiscount && originalPrice > price && (
                        <del>Rs. {originalPrice.toLocaleString("en-PK")}</del>
                      )}
                    </div>

                    <div className="customer-wishlist-actions">
                      <Link
                        to={`/product/${product.id}`}
                        className="customer-wishlist-view"
                      >
                        View Product
                      </Link>

                      <button
                        className="customer-wishlist-cart"
                        onClick={() => addToCart(product)}
                      >
                        <ShoppingBag size={16} />
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Wishlist Bottom Note */}
      {wishlist.length > 0 && (
        <div className="customer-wishlist-note">
          <Sparkles size={18} />
          <p>
            Good taste deserves a second look. Your favorite pieces are saved
            here whenever you need them.
          </p>
        </div>
      )}
    </div>
  );
}

export default CustomerWishlist;

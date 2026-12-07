import { useState } from "react";
import { useCart } from "../Components/CartContext";
import Category from "../Components/Category";
import MyOrders from "../Components/MyOrders";

function Home() {
  const { wishlist, addToCart, toggleWishlist } = useCart();
  const [selectedCategory, setSelectedCategory] = useState("All");

  return (
    <main>
      <section className="hero">
        <video autoPlay muted loop playsInline className="hero-video">
          <source src="/videos/hero-video.mp4" type="video/mp4" />
        </video>

        <div className="hero-content">
          <p>THE NEW FASHION EXPERIENCE</p>
          <h1>
            Discover Your
            <br />
            Personal Style
          </h1>
          <p>Elegance is an attitude. Make every moment yours.</p>
          <a href="/new-arrivals" className="hero-btn">
            Explore Now
          </a>
        </div>
      </section>

      <section className="fashion-banner" id="about">
        <div className="banner-image">
          <img src="/images/center.jpg" alt="ÉLAN Fashion Collection" />
        </div>

        <div className="banner-content">
          <p>STYLE THAT SPEAKS</p>
          <h2>
            Fashion Made
            <br />
            For You
          </h2>
          <p>
            Explore thoughtfully selected pieces that bring confidence and
            elegance to your everyday wardrobe.
          </p>
          <a href="/new-arrivals">Discover More →</a>
        </div>
      </section>

      <Category
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
      />

      <section className="wishlist-section" id="wishlist">
        <div className="section-heading">
          <p>YOUR FAVOURITES</p>
          <h2>My Wishlist ♡</h2>
        </div>

        {wishlist.length === 0 ? (
          <p className="empty-message">Your wishlist is empty.</p>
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

      <MyOrders />
    </main>
  );
}

export default Home;

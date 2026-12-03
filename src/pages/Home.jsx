import { useState } from "react";
import { useCart } from "../Components/CartContext";
import Category from "../Components/Category";

const products = [
  {
    id: 1,
    name: "Classic Outfit",
    category: "Clothing",
    price: 3500,
    image: "/images/outfit.jpg",
    rating: 4.8,
    tag: "NEW",
    description: "A timeless outfit designed for effortless everyday elegance.",
  },
  {
    id: 2,
    name: "Elegant Handbag",
    category: "Bags",
    price: 2800,
    image: "/images/bag.jpg",
    rating: 4.5,
    tag: "",
    description: "An elegant handbag that adds a refined touch to your look.",
  },
  {
    id: 3,
    name: "Modern Shoes",
    category: "Shoes",
    price: 4200,
    image: "/images/shoes.jpg",
    rating: 4.9,
    tag: "TRENDING",
    description: "Comfortable and stylish shoes for every occasion.",
  },
  {
    id: 4,
    name: "Luxury Watch",
    category: "Accessories",
    price: 3000,
    image: "/images/watch.jpg",
    rating: 4.6,
    tag: "",
    description: "A sophisticated watch made to complete your style.",
  },
];

function Home() {
  const {
    cart,
    wishlist,
    addToCart,
    changeQuantity,
    removeFromCart,
    toggleWishlist,
  } = useCart();

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("default");
  const [selectedProduct, setSelectedProduct] = useState(null);

  const filteredProducts = products
    .filter((product) => {
      const matchesCategory =
        selectedCategory === "All" || product.category === selectedCategory;

      const matchesSearch =
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase());

      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortOrder === "low-high") return a.price - b.price;
      if (sortOrder === "high-low") return b.price - a.price;
      if (sortOrder === "name") return a.name.localeCompare(b.name);
      return 0;
    });

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <main>
      {/* Hero Section */}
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
          <a href="#new-arrivals" className="hero-btn">
            Explore Collection
          </a>
        </div>
      </section>

      {/* Fashion Banner */}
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
          <a href="#new-arrivals">Discover More →</a>
        </div>
      </section>

      {/* Categories */}
      <Category
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
      />

      {/* New Arrivals */}
      <section className="products-section" id="new-arrivals">
        <div className="section-heading">
          <p>OUR LATEST COLLECTION</p>
          <h2>New Arrivals</h2>
        </div>

        {/* Search */}
        <div className="product-toolbar" id="product-search">
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="default">Sort By</option>
            <option value="low-high">Price: Low to High</option>
            <option value="high-low">Price: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>

        {/* Category Filters */}
        <div className="filter-buttons">
          {["All", "Clothing", "Bags", "Shoes", "Accessories"].map(
            (category) => (
              <button
                key={category}
                className={selectedCategory === category ? "active" : ""}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ),
          )}
        </div>

        {/* Products */}
        <div className="product-grid">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product) => {
              const isWishlisted = wishlist.some(
                (item) => item.name === product.name,
              );

              return (
                <div className="product-card" key={product.id}>
                  <div className="product-image">
                    <img src={product.image} alt={product.name} />

                    {product.tag && (
                      <span className="product-tag">{product.tag}</span>
                    )}

                    <button
                      className={`wishlist-btn ${isWishlisted ? "liked" : ""}`}
                      onClick={() => toggleWishlist(product)}
                      aria-label="Add to wishlist"
                    >
                      {isWishlisted ? "♥" : "♡"}
                    </button>

                    <button
                      className="quick-view-btn"
                      onClick={() => setSelectedProduct(product)}
                    >
                      Quick View
                    </button>
                  </div>

                  <div className="product-info">
                    <p>{product.category}</p>
                    <h3>{product.name}</h3>
                    <span className="product-rating">★ {product.rating}</span>
                    <h4>Rs. {product.price.toLocaleString("en-PK")}</h4>

                    <button
                      className="add-cart-btn"
                      onClick={() => addToCart(product)}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <p className="no-products">No products found.</p>
          )}
        </div>
      </section>

      {/* Quick View */}
      {selectedProduct && (
        <div
          className="quick-view-overlay"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="quick-view-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close-modal"
              onClick={() => setSelectedProduct(null)}
            >
              ×
            </button>

            <img src={selectedProduct.image} alt={selectedProduct.name} />

            <div className="quick-view-info">
              <p>{selectedProduct.category}</p>
              <h2>{selectedProduct.name}</h2>
              <span>★ {selectedProduct.rating}</span>
              <h3>Rs. {selectedProduct.price.toLocaleString("en-PK")}</h3>
              <p>{selectedProduct.description}</p>

              <button
                className="add-cart-btn"
                onClick={() => {
                  addToCart(selectedProduct);
                  setSelectedProduct(null);
                }}
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Wishlist */}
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

      {/* Shopping Cart */}
      <section className="cart-section" id="shopping-cart">
        <div className="section-heading">
          <p>YOUR SELECTED ITEMS</p>
          <h2>Shopping Cart</h2>
        </div>

        {cart.length === 0 ? (
          <p className="empty-message">Your shopping cart is empty.</p>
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
              <h3>Total: Rs. {total.toLocaleString("en-PK")}</h3>
              <button className="checkout-btn">Proceed to Checkout</button>
            </div>
          </>
        )}
      </section>
    </main>
  );
}

export default Home;

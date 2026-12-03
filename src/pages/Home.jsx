import { useState } from "react";
import Category from "../Components/Category";
import { useCart } from "../Components/CartContext";

function Home() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedProduct, setSelectedProduct] = useState(null);

  const {
    cart,
    addToCart,
    changeQuantity,
    removeFromCart,
    wishlist,
    toggleWishlist,
  } = useCart();

  const products = [
    {
      name: "Classic Outfit",
      category: "Clothing",
      image: "/images/outfit.jpg",
      price: 3500,
      rating: "4.8",
      tag: "NEW",
      description: "A stylish outfit designed for every moment.",
    },
    {
      name: "Elegant Handbag",
      category: "Bags",
      image: "/images/bag.jpg",
      price: 2800,
      rating: "4.5",
      tag: "",
      description: "An elegant handbag for your everyday style.",
    },
    {
      name: "Modern Shoes",
      category: "Shoes",
      image: "/images/shoes.jpg",
      price: 4200,
      rating: "4.9",
      tag: "TRENDING",
      description: "Modern and comfortable shoes.",
    },
    {
      name: "Luxury Watch",
      category: "Accessories",
      image: "/images/watch.jpg",
      price: 3000,
      rating: "4.6",
      tag: "",
      description: "A timeless accessory for a classy look.",
    },
  ];

  const filteredProducts =
    selectedCategory === "All"
      ? products
      : products.filter((p) => p.category === selectedCategory);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  return (
    <main>
      {/* Hero */}
      <section className="hero">
        <video className="hero-video" autoPlay muted loop playsInline>
          <source src="/videos/hero-video.mp4" type="video/mp4" />
        </video>

        <div className="hero-content">
          <p>THE NEW SEASON COLLECTION</p>
          <h1>
            Style That <br />
            Speaks For You.
          </h1>
          <a href="#new-arrivals" className="hero-btn">
            SHOP NOW
          </a>
        </div>
      </section>

      {/* Fashion Banner */}
      <section className="fashion-banner">
        <img src="/images/center.jpg" alt="New fashion collection" />

        <div className="banner-content">
          <p>DISCOVER YOUR STYLE</p>
          <h2>Made To Make An Impression.</h2>
          <a href="#collections">EXPLORE COLLECTION</a>
        </div>
      </section>

      {/* Categories */}
      <Category
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      {/* New Arrivals */}
      <section className="new-arrivals" id="new-arrivals">
        <div className="section-heading">
          <p>FRESH FROM ELAN</p>
          <h2>
            {selectedCategory === "All" ? "New Arrivals" : selectedCategory}
          </h2>
          <span>Explore our latest fashion collection.</span>
        </div>

        <div className="filter-buttons">
          {["All", "Clothing", "Bags", "Shoes", "Accessories"].map(
            (category) => (
              <button
                key={category}
                className={selectedCategory === category ? "active" : ""}
                onClick={() => setSelectedCategory(category)}
              >
                {category === "All" ? "All Products" : category}
              </button>
            ),
          )}
        </div>

        <div className="product-grid">
          {filteredProducts.map((product) => (
            <div className="product-card" key={product.name}>
              <div className="product-image">
                <img src={product.image} alt={product.name} />

                {product.tag && (
                  <span className="product-tag">{product.tag}</span>
                )}

                {/* Wishlist Button */}
                <button
                  className="wishlist-btn"
                  onClick={() => toggleWishlist(product)}
                  aria-label="Add to wishlist"
                >
                  {wishlist.some((item) => item.name === product.name)
                    ? "♥"
                    : "♡"}
                </button>

                <button
                  className="quick-view-btn"
                  onClick={() => setSelectedProduct(product)}
                >
                  QUICK VIEW
                </button>
              </div>

              <div className="product-info">
                <h3>{product.name}</h3>

                <p className="rating">
                  ★★★★★ <span>({product.rating})</span>
                </p>

                <p className="price">
                  Rs. {product.price.toLocaleString("en-PK")}
                </p>

                <button
                  className="add-cart-btn"
                  onClick={() => addToCart(product)}
                >
                  ADD TO CART
                </button>
              </div>
            </div>
          ))}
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
              className="close-quick-view"
              onClick={() => setSelectedProduct(null)}
            >
              ×
            </button>

            <img src={selectedProduct.image} alt={selectedProduct.name} />

            <div className="quick-view-details">
              <p className="quick-view-category">{selectedProduct.category}</p>

              <h2>{selectedProduct.name}</h2>

              <p className="rating">★★★★★ ({selectedProduct.rating})</p>

              <h3>Rs. {selectedProduct.price.toLocaleString("en-PK")}</h3>

              <p>{selectedProduct.description}</p>

              <button
                className="quick-view-close-btn"
                onClick={() => addToCart(selectedProduct)}
              >
                ADD TO CART
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Shopping Cart */}
      <section className="shopping-cart" id="shopping-cart">
        <div className="section-heading">
          <p>YOUR SELECTION</p>
          <h2>Shopping Cart ({totalItems})</h2>
          <span>Your favourite pieces, all in one place.</span>
        </div>

        {cart.length === 0 ? (
          <p className="empty-cart">Your shopping cart is empty.</p>
        ) : (
          <>
            <div className="cart-items">
              {cart.map((item) => (
                <div className="cart-item" key={item.name}>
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

                  <button
                    className="remove-cart"
                    onClick={() => removeFromCart(item.name)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div className="cart-total">
              <h3>Total: Rs. {totalPrice.toLocaleString("en-PK")}</h3>
            </div>
          </>
        )}
      </section>
    </main>
  );
}

export default Home;

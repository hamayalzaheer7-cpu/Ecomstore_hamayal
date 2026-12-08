import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../Components/CartContext";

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

function NewArrivals() {
  const navigate = useNavigate();

  const { wishlist, addToCart, toggleWishlist } = useCart();

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("default");
  const [selectedProduct, setSelectedProduct] = useState(null);

  const reviews = JSON.parse(localStorage.getItem("elan-reviews") || "[]");

  const getProductRating = (product) => {
    const productReviews = reviews.filter(
      (review) => review.productId === product.id,
    );

    if (productReviews.length === 0) {
      return {
        average: product.rating,
        count: 0,
      };
    }

    const total = productReviews.reduce(
      (sum, review) => sum + review.rating,
      0,
    );

    return {
      average: (total / productReviews.length).toFixed(1),
      count: productReviews.length,
    };
  };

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

  return (
    <main>
      <section className="products-section" id="new-arrivals">
        <div className="section-heading">
          <p>OUR LATEST COLLECTION</p>
          <h2>New Arrivals</h2>
        </div>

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

        <div className="product-grid">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product) => {
              const isWishlisted = wishlist.some(
                (item) => item.id === product.id,
              );

              const productRating = getProductRating(product);

              return (
                <div className="product-card" key={product.id}>
                  <div className="product-image">
                    <img
                      src={product.image}
                      alt={product.name}
                      onClick={() => navigate(`/product/${product.id}`)}
                    />

                    {product.tag && (
                      <span className="product-tag">{product.tag}</span>
                    )}

                    <button
                      className={`wishlist-btn ${isWishlisted ? "liked" : ""}`}
                      onClick={() => toggleWishlist(product)}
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

                    <div className="customer-rating">
                      <span>★ {productRating.average}</span>
                      <small>
                        ({productRating.count}{" "}
                        {productRating.count === 1 ? "Review" : "Reviews"})
                      </small>
                    </div>

                    <h4>Rs. {product.price.toLocaleString("en-PK")}</h4>

                    <button
                      className="add-cart-btn"
                      onClick={() => addToCart(product)}
                    >
                      Add to Cart
                    </button>

                    <button
                      className="details-btn"
                      onClick={() => navigate(`/product/${product.id}`)}
                    >
                      View Details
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

              <span>★ {getProductRating(selectedProduct).average}</span>

              <p>{getProductRating(selectedProduct).count} Customer Reviews</p>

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

              <button
                className="details-btn"
                onClick={() => {
                  navigate(`/product/${selectedProduct.id}`);
                  setSelectedProduct(null);
                }}
              >
                View Full Details
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default NewArrivals;

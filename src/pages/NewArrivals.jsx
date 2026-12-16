import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useCart } from "../Components/CartContext";

import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../Config/firebase";

function NewArrivals() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const { wishlist, addToCart, toggleWishlist } = useCart();

  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get("category") || "All",
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("default");
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Get products from Firebase in real time
  useEffect(() => {
    const productsRef = collection(db, "products");

    const unsubscribe = onSnapshot(
      productsRef,
      (snapshot) => {
        const firebaseProducts = snapshot.docs.map((item) => {
          const data = item.data();

          return {
            ...data,
            id: data.id ?? item.id,
          };
        });

        setProducts(firebaseProducts);
        setLoading(false);
        setError("");
      },
      (firebaseError) => {
        console.log("Products Fetch Error:", firebaseError);

        setError(
          firebaseError.code === "permission-denied"
            ? "You do not have permission to view products."
            : "Unable to load products. Please try again.",
        );

        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  // Get customer reviews from Firebase in real time
  useEffect(() => {
    const reviewsRef = collection(db, "reviews");

    const unsubscribe = onSnapshot(
      reviewsRef,
      (snapshot) => {
        const firebaseReviews = snapshot.docs.map((item) => ({
          ...item.data(),
          firestoreId: item.id,
        }));

        setReviews(firebaseReviews);
      },
      (firebaseError) => {
        console.log("Reviews Fetch Error:", firebaseError);
      },
    );

    return () => unsubscribe();
  }, []);

  // Calculate product rating using Firebase reviews
  const getProductRating = (product) => {
    const productReviews = reviews.filter(
      (review) => String(review.productId) === String(product.id),
    );

    if (productReviews.length === 0) {
      return {
        average: product.rating || 5.0,
        count: 0,
      };
    }

    const total = productReviews.reduce(
      (sum, review) => sum + Number(review.rating),
      0,
    );

    return {
      average: (total / productReviews.length).toFixed(1),
      count: productReviews.length,
    };
  };

  // Search, category filter and sorting
  const filteredProducts = products
    .filter((product) => {
      const matchesCategory =
        selectedCategory === "All" || product.category === selectedCategory;

      const matchesSearch =
        product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category?.toLowerCase().includes(searchTerm.toLowerCase());

      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortOrder === "low-high") {
        return Number(a.price) - Number(b.price);
      }

      if (sortOrder === "high-low") {
        return Number(b.price) - Number(a.price);
      }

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
          {loading ? (
            <p className="no-products">Loading products...</p>
          ) : error ? (
            <p className="no-products">{error}</p>
          ) : filteredProducts.length > 0 ? (
            filteredProducts.map((product) => {
              const isWishlisted = wishlist.some(
                (item) => String(item.id) === String(product.id),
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

                    <h4>Rs. {Number(product.price).toLocaleString("en-PK")}</h4>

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

              <h3>
                Rs. {Number(selectedProduct.price).toLocaleString("en-PK")}
              </h3>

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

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
  const [categories, setCategories] = useState([]);
  const [reviews, setReviews] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get("category") || "All",
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("default");
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Load products from Firebase
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        const firebaseProducts = snapshot.docs.map((item) => {
          const data = item.data();

          return {
            ...data,
            id: data.id ?? item.id,
            discountPercent: Number(data.discountPercent || 0),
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

  // Load categories from Firebase
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "categories"),
      (snapshot) => {
        const firebaseCategories = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        setCategories(firebaseCategories);
      },
      (firebaseError) => {
        console.log("Categories Fetch Error:", firebaseError);
      },
    );

    return () => unsubscribe();
  }, []);

  // Load reviews from Firebase
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "reviews"),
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

  // Dynamic category names
  const categoryNames =
    categories.length > 0
      ? categories.map((category) => category.name)
      : [
          ...new Set(
            products.map((product) => product.category).filter(Boolean),
          ),
        ];

  // Get product tags (supports old single-tag products)
  const getProductTags = (product) => {
    if (Array.isArray(product.tags)) {
      return product.tags;
    }

    return product.tag ? [product.tag] : [];
  };

  // Get valid discount percentage
  const getDiscount = (product) => {
    const discount = Number(product.discountPercent || 0);

    if (!Number.isFinite(discount) || discount < 0 || discount > 100) {
      return 0;
    }

    return discount;
  };

  // Calculate discounted price
  const getDiscountedPrice = (product) => {
    const originalPrice = Number(product.price || 0);
    const discount = getDiscount(product);

    return Math.round(originalPrice * (1 - discount / 100));
  };

  // Calculate rating using approved reviews only
  const getProductRating = (product) => {
    const productReviews = reviews.filter(
      (review) =>
        String(review.productId) === String(product.id) &&
        (review.status === "approved" || !review.status),
    );

    if (productReviews.length === 0) {
      return {
        average: product.rating || 5.0,
        count: 0,
      };
    }

    const total = productReviews.reduce(
      (sum, review) => sum + Number(review.rating || 0),
      0,
    );

    return {
      average: (total / productReviews.length).toFixed(1),
      count: productReviews.length,
    };
  };

  // Prepare product for cart
  const handleAddToCart = (product) => {
    const originalPrice = Number(product.price || 0);
    const discount = getDiscount(product);
    const discountedPrice = getDiscountedPrice(product);

    addToCart({
      ...product,
      price: discountedPrice,
      originalPrice,
      discountPercent: discount,
    });
  };

  // Search, category filter and sorting
  const filteredProducts = products
    .filter((product) => {
      const matchesCategory =
        selectedCategory === "All" || product.category === selectedCategory;

      const search = searchTerm.toLowerCase();

      const matchesSearch =
        product.name?.toLowerCase().includes(search) ||
        product.category?.toLowerCase().includes(search) ||
        getProductTags(product).some((tag) =>
          tag.toLowerCase().includes(search),
        );

      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortOrder === "low-high") {
        return getDiscountedPrice(a) - getDiscountedPrice(b);
      }

      if (sortOrder === "high-low") {
        return getDiscountedPrice(b) - getDiscountedPrice(a);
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

        {/* SEARCH AND SORT */}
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

        {/* CATEGORY FILTERS */}
        <div className="filter-buttons">
          <button
            className={selectedCategory === "All" ? "active" : ""}
            onClick={() => setSelectedCategory("All")}
          >
            All
          </button>

          {categoryNames.map((category) => (
            <button
              key={category}
              className={selectedCategory === category ? "active" : ""}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {/* PRODUCTS */}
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
              const productTags = getProductTags(product);
              const discount = getDiscount(product);
              const hasDiscount = discount > 0;
              const discountedPrice = getDiscountedPrice(product);

              return (
                <div className="product-card" key={product.id}>
                  <div className="product-image">
                    <img
                      src={product.image}
                      alt={product.name}
                      onClick={() => navigate(`/product/${product.id}`)}
                    />

                    {/* DISCOUNT BADGE */}
                    {hasDiscount && (
                      <span className="product-discount-tag">
                        {discount}% OFF
                      </span>
                    )}

                    {/* DYNAMIC PRODUCT TAGS */}
                    {productTags.length > 0 && (
                      <div className="product-tags">
                        {productTags.map((tag, index) => (
                          <span className="product-tag" key={`${tag}-${index}`}>
                            {tag}
                          </span>
                        ))}
                      </div>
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

                    {/* PRODUCT PRICES */}
                    <div className="product-prices">
                      {hasDiscount ? (
                        <>
                          <h4>Rs. {discountedPrice.toLocaleString("en-PK")}</h4>

                          <del>
                            Rs. {Number(product.price).toLocaleString("en-PK")}
                          </del>
                        </>
                      ) : (
                        <h4>
                          Rs. {Number(product.price).toLocaleString("en-PK")}
                        </h4>
                      )}
                    </div>

                    <button
                      className="add-cart-btn"
                      onClick={() => handleAddToCart(product)}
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

      {/* QUICK VIEW MODAL */}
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

            <div className="quick-view-image">
              <img src={selectedProduct.image} alt={selectedProduct.name} />

              {getDiscount(selectedProduct) > 0 && (
                <span className="product-discount-tag">
                  {getDiscount(selectedProduct)}% OFF
                </span>
              )}
            </div>

            <div className="quick-view-info">
              <p>{selectedProduct.category}</p>

              {/* QUICK VIEW TAGS */}
              {getProductTags(selectedProduct).length > 0 && (
                <div className="product-tags">
                  {getProductTags(selectedProduct).map((tag, index) => (
                    <span className="product-tag" key={`${tag}-${index}`}>
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <h2>{selectedProduct.name}</h2>

              <span>★ {getProductRating(selectedProduct).average}</span>

              <p>{getProductRating(selectedProduct).count} Customer Reviews</p>

              {/* QUICK VIEW PRICES */}
              <div className="product-prices quick-view-prices">
                {getDiscount(selectedProduct) > 0 ? (
                  <>
                    <h3>
                      Rs.{" "}
                      {getDiscountedPrice(selectedProduct).toLocaleString(
                        "en-PK",
                      )}
                    </h3>

                    <del>
                      Rs.{" "}
                      {Number(selectedProduct.price).toLocaleString("en-PK")}
                    </del>
                  </>
                ) : (
                  <h3>
                    Rs. {Number(selectedProduct.price).toLocaleString("en-PK")}
                  </h3>
                )}
              </div>

              <p>{selectedProduct.description}</p>

              <button
                className="add-cart-btn"
                onClick={() => {
                  handleAddToCart(selectedProduct);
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

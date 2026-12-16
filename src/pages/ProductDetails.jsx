import { useParams, Link, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { useCart } from "../Components/CartContext";

import {
  doc,
  collection,
  onSnapshot,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../Config/firebase";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const { addToCart, wishlist, toggleWishlist } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState("");

  const [customerName, setCustomerName] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [rating, setRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);

  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  // Load product from Firebase
  useEffect(() => {
    setLoading(true);
    setProduct(null);
    setError("");
    setQuantity(1);
    setSelectedSize("");

    const productRef = doc(db, "products", String(id));

    const unsubscribe = onSnapshot(
      productRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const productData = snapshot.data();

          setProduct({
            ...productData,
            id: productData.id ?? snapshot.id,
          });
        } else {
          setProduct(null);
        }

        setLoading(false);
      },
      (firebaseError) => {
        console.log("Product Details Error:", firebaseError);

        setError(
          firebaseError.code === "permission-denied"
            ? "You do not have permission to view this product."
            : "Unable to load product. Please try again.",
        );

        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [id]);

  // Load reviews from Firebase
  useEffect(() => {
    const reviewsRef = collection(db, "reviews");

    const unsubscribe = onSnapshot(
      reviewsRef,
      (snapshot) => {
        const loadedReviews = snapshot.docs.map((item) => ({
          ...item.data(),
          firestoreId: item.id,
        }));

        setReviews(loadedReviews);
        setReviewsLoading(false);
      },
      (firebaseError) => {
        console.log("Reviews Fetch Error:", firebaseError);
        setReviewsLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <section className="product-details">
        <h2>Loading Product...</h2>
      </section>
    );
  }

  if (error) {
    return (
      <section className="product-details">
        <h2>{error}</h2>
        <Link to="/new-arrivals">Back to New Arrivals</Link>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="product-details">
        <h2>Product Not Found</h2>
        <Link to="/new-arrivals">Back to New Arrivals</Link>
      </section>
    );
  }

  const isWishlisted = wishlist.some(
    (item) => String(item.id) === String(product.id),
  );

  // Only approved reviews are displayed
  // Old reviews without status are treated as approved
  const productReviews = reviews.filter(
    (review) =>
      String(review.productId) === String(product.id) &&
      (review.status === "approved" || !review.status),
  );

  // Calculate average rating
  const averageRating =
    productReviews.length > 0
      ? (
          productReviews.reduce(
            (sum, review) => sum + Number(review.rating || 0),
            0,
          ) / productReviews.length
        ).toFixed(1)
      : product.rating || 5;

  // Product sizes
  const productSizes =
    product.sizes ||
    (product.category === "Clothing"
      ? ["S", "M", "L", "XL"]
      : product.category === "Shoes"
        ? ["36", "37", "38", "39", "40", "41"]
        : []);

  // Add product to cart
  const handleAddToCart = () => {
    const customer = JSON.parse(
      localStorage.getItem("elan-customer-login") || "null",
    );

    if (!customer?.id) {
      alert("Please login first, then you can add products to your cart.");

      navigate("/customer-login", {
        state: { from: location.pathname },
      });

      return;
    }

    if (productSizes.length > 0 && !selectedSize) {
      alert("Please select a size first.");
      return;
    }

    const cartProduct = {
      ...product,
      selectedSize: selectedSize || "",
    };

    for (let i = 0; i < quantity; i++) {
      addToCart(cartProduct);
    }

    alert("Product added to cart successfully!");
  };

  // Submit review for admin approval
  const handleReviewSubmit = async (e) => {
    e.preventDefault();

    if (!customerName.trim() || !reviewText.trim()) {
      alert("Please fill in all review fields.");
      return;
    }

    setSubmittingReview(true);

    try {
      const customer = JSON.parse(
        localStorage.getItem("elan-customer-login") || "null",
      );

      const newReview = {
        productId: product.id,
        customerId: customer?.id || "",
        customerName: customerName.trim(),
        rating: Number(rating),
        reviewText: reviewText.trim(),
        date: new Date().toLocaleDateString("en-PK"),
        showOnHome: true,

        // Review will not be public until admin approves it
        status: "pending",

        createdAt: serverTimestamp(),
      };

      await addDoc(collection(db, "reviews"), newReview);

      setCustomerName("");
      setReviewText("");
      setRating(5);

      alert(
        "Your review has been submitted successfully! It will appear after admin approval.",
      );
    } catch (firebaseError) {
      console.log("Submit Review Error:", firebaseError);

      alert(
        firebaseError.code === "permission-denied"
          ? "You do not have permission to submit a review."
          : "Unable to submit your review. Please try again.",
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <main>
      <section className="product-details">
        <Link to="/new-arrivals" className="back-btn">
          ← Back to Products
        </Link>

        <div className="details-container">
          <div className="details-image">
            <img
              src={product.image}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>

          <div className="details-info">
            <p>{product.category}</p>

            <h2>{product.name}</h2>

            <span>★ {averageRating}</span>

            <p>{productReviews.length} Customer Reviews</p>

            <h3>Rs. {Number(product.price || 0).toLocaleString("en-PK")}</h3>

            <p>
              {product.description || "A beautiful addition to your wardrobe."}
            </p>

            <div className="product-extra-details">
              <h3>Product Description</h3>

              <p>
                {product.details ||
                  `${product.name} is designed to bring style and elegance to your everyday look. A beautiful addition to your collection.`}
              </p>
            </div>

            <div className="product-highlights">
              <h3>Product Highlights</h3>

              <ul>
                {(
                  product.highlights || [
                    "Elegant design",
                    "Premium style",
                    "Perfect for everyday use",
                  ]
                ).map((highlight, index) => (
                  <li key={index}>{highlight}</li>
                ))}
              </ul>
            </div>

            {productSizes.length > 0 && (
              <div className="product-size-section">
                <h3>Select Size</h3>

                <div className="product-size-options">
                  {productSizes.map((size) => (
                    <button
                      type="button"
                      key={size}
                      className={selectedSize === size ? "selected-size" : ""}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="quantity-controls">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
              >
                −
              </button>

              <span>{quantity}</span>

              <button type="button" onClick={() => setQuantity(quantity + 1)}>
                +
              </button>
            </div>

            <button
              type="button"
              className="add-cart-btn"
              onClick={handleAddToCart}
            >
              Add to Cart
            </button>

            <button
              type="button"
              className="details-wishlist-btn"
              onClick={() => toggleWishlist(product)}
            >
              {isWishlisted ? "♥ Added to Wishlist" : "♡ Add to Wishlist"}
            </button>

            <div className="product-shipping-info">
              <h4>Shipping & Returns</h4>
              <p>✓ Cash on Delivery Available</p>
              <p>✓ Free Shipping Above Rs. 5,000</p>
              <p>✓ 7 Days Return Policy</p>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="reviews-section">
        <div className="section-heading">
          <p>WHAT CUSTOMERS SAY</p>
          <h2>Customer Reviews</h2>
        </div>

        <div className="review-form">
          <h3>Write a Review</h3>

          <form onSubmit={handleReviewSubmit}>
            <input
              type="text"
              placeholder="Your Name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
            />

            <label>Choose Rating</label>

            <div className="rating-select">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  className={rating >= star ? "active-star" : ""}
                  onClick={() => setRating(star)}
                >
                  ★
                </button>
              ))}
            </div>

            <textarea
              placeholder="Write your review..."
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              rows="4"
              required
            />

            <button
              type="submit"
              className="submit-review-btn"
              disabled={submittingReview}
            >
              {submittingReview ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        </div>

        <div className="reviews-list">
          {reviewsLoading ? (
            <p className="no-reviews">Loading reviews...</p>
          ) : productReviews.length === 0 ? (
            <p className="no-reviews">
              No approved reviews yet. Be the first to review!
            </p>
          ) : (
            [...productReviews].reverse().map((review) => (
              <div className="review-card" key={review.firestoreId}>
                <div className="review-top">
                  <h4>{review.customerName}</h4>
                  <span>{review.date}</span>
                </div>

                <div className="review-stars">
                  {"★".repeat(Number(review.rating) || 0)}
                  {"☆".repeat(5 - (Number(review.rating) || 0))}
                </div>

                <p>{review.reviewText}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </main>
  );
}

export default ProductDetails;

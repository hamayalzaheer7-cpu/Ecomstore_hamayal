import { useParams, Link } from "react-router-dom";
import { useState } from "react";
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

function ProductDetails() {
  const { id } = useParams();
  const { addToCart, wishlist, toggleWishlist } = useCart();

  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [rating, setRating] = useState(5);

  const product = products.find((item) => item.id === Number(id));

  const [reviews, setReviews] = useState(() => {
    return JSON.parse(localStorage.getItem("elan-reviews") || "[]");
  });

  if (!product) {
    return (
      <section className="product-details">
        <h2>Product Not Found</h2>
        <Link to="/new-arrivals">Back to New Arrivals</Link>
      </section>
    );
  }

  const isWishlisted = wishlist.some((item) => item.id === product.id);

  const productReviews = reviews.filter(
    (review) => review.productId === product.id,
  );

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();

    if (!customerName.trim() || !reviewText.trim()) {
      alert("Please fill in all review fields.");
      return;
    }

    const newReview = {
      id: Date.now(),
      productId: product.id,
      customerName: customerName.trim(),
      rating,
      reviewText: reviewText.trim(),
      date: new Date().toLocaleDateString("en-PK"),
    };

    const updatedReviews = [...reviews, newReview];

    setReviews(updatedReviews);
    localStorage.setItem("elan-reviews", JSON.stringify(updatedReviews));

    setCustomerName("");
    setReviewText("");
    setRating(5);

    alert("Your review has been submitted!");
  };

  return (
    <main>
      <section className="product-details">
        <Link to="/new-arrivals" className="back-btn">
          ← Back to Products
        </Link>

        <div className="details-container">
          <div className="details-image">
            <img src={product.image} alt={product.name} />
          </div>

          <div className="details-info">
            <p>{product.category}</p>
            <h2>{product.name}</h2>
            <span>★ {product.rating}</span>
            <h3>Rs. {product.price.toLocaleString("en-PK")}</h3>
            <p>{product.description}</p>

            <div className="quantity-controls">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>
                −
              </button>

              <span>{quantity}</span>

              <button onClick={() => setQuantity(quantity + 1)}>+</button>
            </div>

            <button className="add-cart-btn" onClick={handleAddToCart}>
              Add to Cart
            </button>

            <button
              className="details-wishlist-btn"
              onClick={() => toggleWishlist(product)}
            >
              {isWishlisted ? "♥ Added to Wishlist" : "♡ Add to Wishlist"}
            </button>
          </div>
        </div>
      </section>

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
            />

            <button type="submit" className="submit-review-btn">
              Submit Review
            </button>
          </form>
        </div>

        <div className="reviews-list">
          {productReviews.length === 0 ? (
            <p className="no-reviews">
              No reviews yet. Be the first to review!
            </p>
          ) : (
            [...productReviews].reverse().map((review) => (
              <div className="review-card" key={review.id}>
                <div className="review-top">
                  <h4>{review.customerName}</h4>
                  <span>{review.date}</span>
                </div>

                <div className="review-stars">
                  {"★".repeat(review.rating)}
                  {"☆".repeat(5 - review.rating)}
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

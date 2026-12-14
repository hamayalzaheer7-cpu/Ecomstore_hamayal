import { useParams, Link, useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";
import { useCart } from "../Components/CartContext";

const defaultProducts = [
  {
    id: 1,
    name: "Classic Outfit",
    category: "Clothing",
    price: 3500,
    image: "/images/outfit.jpg",
    rating: 4.8,
    tag: "NEW",
    description: "A timeless outfit designed for effortless everyday elegance.",
    details:
      "Designed for women who love comfortable yet elegant fashion. This outfit is suitable for casual outings, gatherings and everyday styling.",
    highlights: ["Elegant design", "Comfortable fit", "Versatile styling"],
    sizes: ["S", "M", "L", "XL"],
  },
  {
    id: 2,
    name: "Elegant Handbag",
    category: "Bags",
    price: 2800,
    image: "/images/bag.jpg",
    rating: 4.5,
    description: "An elegant handbag that adds a refined touch to your look.",
    details:
      "A stylish handbag designed to complement your everyday outfits. Its elegant appearance makes it suitable for casual and formal occasions.",
    highlights: ["Elegant appearance", "Everyday use", "Stylish design"],
  },
  {
    id: 3,
    name: "Modern Shoes",
    category: "Shoes",
    price: 4200,
    image: "/images/shoes.jpg",
    rating: 4.9,
    description: "Comfortable and stylish shoes for every occasion.",
    details:
      "Designed to combine everyday comfort with modern fashion. These shoes are a great choice for casual outings and daily wear.",
    highlights: ["Modern design", "Comfortable wear", "Versatile styling"],
    sizes: ["36", "37", "38", "39", "40", "41"],
  },
  {
    id: 4,
    name: "Luxury Watch",
    category: "Accessories",
    price: 3000,
    image: "/images/watch.jpg",
    rating: 4.6,
    description: "A sophisticated watch made to complete your style.",
    details:
      "A refined accessory that adds a sophisticated finishing touch to your overall look.",
    highlights: ["Classic styling", "Elegant finish", "Everyday accessory"],
  },
];

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const { addToCart, wishlist, toggleWishlist } = useCart();

  const savedProducts = JSON.parse(
    localStorage.getItem("elan-products") || "null",
  );

  const products =
    Array.isArray(savedProducts) && savedProducts.length > 0
      ? savedProducts
      : defaultProducts;

  const product = products.find((item) => String(item.id) === String(id));

  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [rating, setRating] = useState(5);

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

  const isWishlisted = wishlist.some(
    (item) => String(item.id) === String(product.id),
  );

  const productReviews = reviews.filter(
    (review) => String(review.productId) === String(product.id),
  );

  const averageRating =
    productReviews.length > 0
      ? (
          productReviews.reduce(
            (sum, review) => sum + Number(review.rating),
            0,
          ) / productReviews.length
        ).toFixed(1)
      : product.rating || 5;

  const productSizes =
    product.sizes ||
    (product.category === "Clothing"
      ? ["S", "M", "L", "XL"]
      : product.category === "Shoes"
        ? ["36", "37", "38", "39", "40", "41"]
        : []);

  // Add product to cart after checking customer login
  const handleAddToCart = () => {
    const customer = JSON.parse(
      localStorage.getItem("elan-customer-login") || "null",
    );

    // Check customer login
    if (!customer?.id) {
      alert("Please login first, then you can add products to your cart.");

      navigate("/customer-login", {
        state: { from: location.pathname },
      });

      return;
    }

    // Check product size
    if (productSizes.length > 0 && !selectedSize) {
      alert("Please select a size first.");
      return;
    }

    const cartProduct = {
      ...product,
      selectedSize: selectedSize || "",
    };

    // Add product according to selected quantity
    for (let i = 0; i < quantity; i++) {
      addToCart(cartProduct);
    }

    alert("Product added to cart successfully!");
  };

  // Submit customer review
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

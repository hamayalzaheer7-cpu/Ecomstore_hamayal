import { useParams, Link, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { useCart } from "../Components/CartContext";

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
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedImage, setSelectedImage] = useState("");

  const [customerName, setCustomerName] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [rating, setRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);

  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  // LOAD PRODUCT FROM MONGODB
  useEffect(() => {
    const loadProduct = async () => {
      try {
        setLoading(true);
        setProduct(null);
        setError("");
        setQuantity(1);
        setSelectedSize("");
        setSelectedColor("");
        setSelectedImage("");

        const response = await fetch("http://localhost:5000/api/products");

        if (!response.ok) {
          throw new Error("Unable to load products.");
        }

        const data = await response.json();
        const products = Array.isArray(data) ? data : data.products || [];

        const foundProduct = products.find(
          (item) =>
            String(item._id || item.id) === String(id) ||
            String(item.id) === String(id),
        );

        if (foundProduct) {
          const loadedProduct = {
            ...foundProduct,
            id: foundProduct._id || foundProduct.id,
          };

          setProduct(loadedProduct);

          const images =
            Array.isArray(loadedProduct.images) &&
            loadedProduct.images.length > 0
              ? loadedProduct.images
              : loadedProduct.image
                ? [loadedProduct.image]
                : [];

          setSelectedImage(images[0] || "");
        } else {
          setProduct(null);
        }
      } catch (fetchError) {
        console.error("Product Details Error:", fetchError);
        setError("Unable to load product. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id]);

  // LOAD REVIEWS FROM MONGODB
  useEffect(() => {
    const loadReviews = async () => {
      try {
        setReviewsLoading(true);

        const response = await fetch("http://localhost:5000/api/reviews");

        if (!response.ok) {
          throw new Error("Unable to load reviews.");
        }

        const data = await response.json();

        const loadedReviews = Array.isArray(data) ? data : data.reviews || [];

        setReviews(
          loadedReviews.map((item) => ({
            ...item,
            id: item._id || item.id,
          })),
        );
      } catch (fetchError) {
        console.error("Reviews Fetch Error:", fetchError);
        setReviews([]);
      } finally {
        setReviewsLoading(false);
      }
    };

    loadReviews();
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

  // PRODUCT IMAGES
  const productImages =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : product.image
        ? [product.image]
        : ["/images/clothing2.jpg"];

  // PRODUCT STOCK
  const stock =
    product.stock === undefined || product.stock === null
      ? null
      : Math.max(0, Number(product.stock));

  const validStock = stock !== null && Number.isFinite(stock);
  const soldOut = validStock && stock <= 0;
  const lowStock = validStock && stock > 0 && stock <= 5;

  // PRODUCT PRICE AND DISCOUNT
  const originalPrice = Number(product.price || 0);
  const discount = Number(product.discountPercent || 0);

  const salePrice =
    product.salePrice !== undefined &&
    product.salePrice !== "" &&
    Number(product.salePrice) < originalPrice
      ? Number(product.salePrice)
      : originalPrice - (originalPrice * discount) / 100;

  const hasDiscount = salePrice < originalPrice && originalPrice > 0;

  const discountPercentage =
    discount > 0
      ? discount
      : originalPrice > 0
        ? Math.round(((originalPrice - salePrice) / originalPrice) * 100)
        : 0;

  // WISHLIST
  const isWishlisted = wishlist.some(
    (item) => String(item.id) === String(product.id),
  );

  // APPROVED REVIEWS
  const productReviews = reviews.filter(
    (review) =>
      String(review.productId) === String(product.id) &&
      (review.status === "approved" || !review.status),
  );

  // AVERAGE RATING
  const averageRating =
    productReviews.length > 0
      ? (
          productReviews.reduce(
            (sum, review) => sum + Number(review.rating || 0),
            0,
          ) / productReviews.length
        ).toFixed(1)
      : product.rating || 5;

  // PRODUCT SIZES
  const productSizes =
    Array.isArray(product.sizes) && product.sizes.length > 0
      ? product.sizes
      : product.category === "Clothing"
        ? ["S", "M", "L", "XL"]
        : product.category === "Shoes"
          ? ["36", "37", "38", "39", "40", "41"]
          : [];

  // PRODUCT COLOURS
  const productColors = Array.isArray(product.colors) ? product.colors : [];

  // PRODUCT TAGS
  const productTags = Array.isArray(product.tags)
    ? product.tags
    : typeof product.tags === "string"
      ? product.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean)
      : [];

  // ADD PRODUCT TO CART
  const handleAddToCart = () => {
    let customer = null;

    try {
      customer = JSON.parse(
        localStorage.getItem("elan-customer-login") || "null",
      );
    } catch {
      customer = null;
    }

    if (!customer?.id) {
      alert("Please login first, then you can add products to your cart.");

      navigate("/customer-login", {
        state: { from: location.pathname },
      });

      return false;
    }

    if (soldOut) {
      alert("Sorry, this product is currently sold out.");
      return false;
    }

    if (productSizes.length > 0 && !selectedSize) {
      alert("Please select a size first.");
      return false;
    }

    if (productColors.length > 0 && !selectedColor) {
      alert("Please select a colour first.");
      return false;
    }

    if (validStock && quantity > stock) {
      alert(`Only ${stock} items are available in stock.`);
      return false;
    }

    const cartProduct = {
      ...product,
      price: salePrice,
      originalPrice,
      selectedSize: selectedSize || "",
      selectedColor: selectedColor || "",
    };

    for (let i = 0; i < quantity; i++) {
      addToCart(cartProduct);
    }

    return true;
  };

  // ADD TO CART BUTTON
  const handleCartClick = () => {
    const added = handleAddToCart();

    if (added) {
      alert("Product added to cart successfully!");
    }
  };

  // BUY NOW BUTTON
  const handleBuyNow = () => {
    const added = handleAddToCart();

    if (added) {
      navigate("/cart");
    }
  };

  // SUBMIT REVIEW TO MONGODB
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
        status: "pending",
        createdAt: new Date().toISOString(),
      };

      const response = await fetch("http://localhost:5000/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newReview),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to submit your review.");
      }

      setCustomerName("");
      setReviewText("");
      setRating(5);

      alert(
        "Your review has been submitted successfully! It will appear after admin approval.",
      );
    } catch (reviewError) {
      console.error("Submit Review Error:", reviewError);
      alert(
        reviewError.message ||
          "Unable to submit your review. Please try again.",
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
          {/* PRODUCT IMAGE GALLERY */}
          <div className="details-image">
            <div className="product-main-image">
              <img
                src={selectedImage || productImages[0]}
                alt={product.name}
                onError={(e) => {
                  e.currentTarget.src = "/images/clothing2.jpg";
                }}
              />

              {hasDiscount && (
                <span className="product-discount-badge">
                  {discountPercentage}% OFF
                </span>
              )}

              {soldOut && (
                <span className="product-soldout-badge">SOLD OUT</span>
              )}
            </div>

            {productImages.length > 1 && (
              <div className="product-gallery-thumbnails">
                {productImages.map((image, index) => (
                  <button
                    type="button"
                    key={index}
                    className={
                      selectedImage === image
                        ? "product-thumbnail active-thumbnail"
                        : "product-thumbnail"
                    }
                    onClick={() => setSelectedImage(image)}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      onError={(e) => {
                        e.currentTarget.src = "/images/clothing2.jpg";
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* PRODUCT INFORMATION */}
          <div className="details-info">
            <p>{product.category}</p>

            <h2>{product.name}</h2>

            <span>★ {averageRating}</span>

            <p>{productReviews.length} Customer Reviews</p>

            {/* PRODUCT TAGS */}
            {productTags.length > 0 && (
              <div className="product-detail-tags">
                {productTags.map((tag, index) => (
                  <span key={index}>{tag}</span>
                ))}
              </div>
            )}

            {/* PRODUCT PRICE */}
            <div className="product-detail-price">
              <h3>Rs. {salePrice.toLocaleString("en-PK")}</h3>

              {hasDiscount && (
                <>
                  <del>Rs. {originalPrice.toLocaleString("en-PK")}</del>
                  <span>{discountPercentage}% OFF</span>
                </>
              )}
            </div>

            <p>
              {product.description || "A beautiful addition to your wardrobe."}
            </p>

            {/* STOCK INFORMATION */}
            {soldOut ? (
              <p className="product-stock-soldout">Currently Sold Out</p>
            ) : lowStock ? (
              <p className="product-stock-warning">
                Only {stock} items left in stock!
              </p>
            ) : validStock ? (
              <p className="product-stock-available">In Stock: {stock} items</p>
            ) : null}

            {/* PRODUCT DESCRIPTION */}
            <div className="product-extra-details">
              <h3>Product Description</h3>

              <p>
                {product.details ||
                  `${product.name} is designed to bring style and elegance to your everyday look. A beautiful addition to your collection.`}
              </p>
            </div>

            {/* PRODUCT HIGHLIGHTS */}
            <div className="product-highlights">
              <h3>Product Highlights</h3>

              <ul>
                {(Array.isArray(product.highlights) &&
                product.highlights.length > 0
                  ? product.highlights
                  : [
                      "Elegant design",
                      "Premium style",
                      "Perfect for everyday use",
                    ]
                ).map((highlight, index) => (
                  <li key={index}>{highlight}</li>
                ))}
              </ul>
            </div>

            {/* SIZE SELECTION */}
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

            {/* COLOUR SELECTION */}
            {productColors.length > 0 && (
              <div className="product-color-section">
                <h3>
                  Select Colour
                  {selectedColor && `: ${selectedColor}`}
                </h3>

                <div className="product-color-options">
                  {productColors.map((color) => (
                    <button
                      type="button"
                      key={color}
                      className={
                        selectedColor === color
                          ? "product-color-btn selected-color"
                          : "product-color-btn"
                      }
                      onClick={() => setSelectedColor(color)}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* QUANTITY */}
            <div className="quantity-controls">
              <button
                type="button"
                disabled={quantity <= 1}
                onClick={() =>
                  setQuantity((previous) => Math.max(1, previous - 1))
                }
              >
                −
              </button>

              <span>{quantity}</span>

              <button
                type="button"
                disabled={soldOut || (validStock && quantity >= stock)}
                onClick={() => setQuantity((previous) => previous + 1)}
              >
                +
              </button>
            </div>

            {/* CART AND BUY NOW */}
            <div className="product-purchase-buttons">
              <button
                type="button"
                className="add-cart-btn"
                onClick={handleCartClick}
                disabled={soldOut}
              >
                {soldOut ? "Sold Out" : "Add to Cart"}
              </button>

              <button
                type="button"
                className="buy-now-btn"
                onClick={handleBuyNow}
                disabled={soldOut}
              >
                Buy Now
              </button>
            </div>

            {/* WISHLIST */}
            <button
              type="button"
              className="details-wishlist-btn"
              onClick={() => toggleWishlist(product)}
            >
              {isWishlisted ? "♥ Added to Wishlist" : "♡ Add to Wishlist"}
            </button>

            {/* SHIPPING INFORMATION */}
            <div className="product-shipping-info">
              <h4>Shipping & Returns</h4>
              <p>✓ Cash on Delivery Available</p>
              <p>✓ Free Shipping Above Rs. 5,000</p>
              <p>✓ 7 Days Return Policy</p>
            </div>
          </div>
        </div>
      </section>

      {/* CUSTOMER REVIEWS */}
      <section className="reviews-section">
        <div className="section-heading">
          <p>WHAT CUSTOMERS SAY</p>
          <h2>Customer Reviews</h2>
        </div>

        {/* REVIEW FORM */}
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

        {/* APPROVED REVIEWS LIST */}
        <div className="reviews-list">
          {reviewsLoading ? (
            <p className="no-reviews">Loading reviews...</p>
          ) : productReviews.length === 0 ? (
            <p className="no-reviews">
              No approved reviews yet. Be the first to review!
            </p>
          ) : (
            [...productReviews].reverse().map((review) => (
              <div className="review-card" key={review.id}>
                <div className="review-top">
                  <h4>{review.customerName}</h4>
                  <span>{review.date}</span>
                </div>

                <div className="review-stars">
                  {"★".repeat(
                    Math.min(5, Math.max(0, Number(review.rating) || 0)),
                  )}
                  {"☆".repeat(
                    5 - Math.min(5, Math.max(0, Number(review.rating) || 0)),
                  )}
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

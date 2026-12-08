import { useState } from "react";
import { Search, Star, Trash2, MessageSquare } from "lucide-react";

function AdminReviews() {
  const [reviews, setReviews] = useState(() => {
    return JSON.parse(localStorage.getItem("elan-reviews") || "[]");
  });

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const products = JSON.parse(localStorage.getItem("elan-products") || "[]");

  const deleteReview = (id) => {
    if (!window.confirm("Are you sure you want to delete this review?")) {
      return;
    }

    const updatedReviews = reviews.filter(
      (review) => String(review.id) !== String(id),
    );

    setReviews(updatedReviews);
    localStorage.setItem("elan-reviews", JSON.stringify(updatedReviews));
  };

  const filteredReviews = [...reviews].reverse().filter((review) => {
    const matchesSearch =
      (review.customerName || "")
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      (review.reviewText || "").toLowerCase().includes(search.toLowerCase());

    const matchesRating = filter === "All" || String(review.rating) === filter;

    return matchesSearch && matchesRating;
  });

  const getProductName = (productId) => {
    const product = products.find(
      (item) => String(item.id) === String(productId),
    );

    return product?.name || `Product #${productId}`;
  };

  return (
    <main className="admin-reviews-page">
      <div className="admin-reviews-heading">
        <div>
          <p>ÉLAN STUDIO / MANAGEMENT</p>
          <h1>Customer Reviews</h1>
          <span>Manage customer feedback and product reviews.</span>
        </div>

        <div className="admin-reviews-count">
          <MessageSquare size={22} />
          <div>
            <strong>{reviews.length}</strong>
            <span>Total Reviews</span>
          </div>
        </div>
      </div>

      <section className="admin-reviews-container">
        <div className="admin-reviews-toolbar">
          <div className="admin-reviews-search">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search customer or review..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="All">All Ratings</option>
            {[5, 4, 3, 2, 1].map((rating) => (
              <option key={rating} value={String(rating)}>
                {rating} Stars
              </option>
            ))}
          </select>
        </div>

        {filteredReviews.length === 0 ? (
          <div className="admin-reviews-empty">
            <MessageSquare size={35} />
            <h3>No reviews found</h3>
            <p>Customer reviews will appear here.</p>
          </div>
        ) : (
          <div className="admin-reviews-list">
            {filteredReviews.map((review, index) => (
              <div className="admin-review-card" key={review.id || index}>
                <div className="admin-review-top">
                  <div>
                    <h3>{review.customerName || "Customer"}</h3>
                    <span>{getProductName(review.productId)}</span>
                  </div>

                  <button
                    className="admin-review-delete"
                    onClick={() => deleteReview(review.id)}
                    title="Delete Review"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="admin-review-rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={16}
                      fill={star <= Number(review.rating) ? "#ed4777" : "none"}
                      color={star <= Number(review.rating) ? "#ed4777" : "#ccc"}
                    />
                  ))}
                </div>

                <p className="admin-review-text">{review.reviewText}</p>

                <span className="admin-review-date">
                  {review.date || "Date not available"}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminReviews;

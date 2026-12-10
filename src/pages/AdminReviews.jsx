import { useState } from "react";
import {
  Search,
  Star,
  Trash2,
  MessageSquare,
  Pencil,
  Save,
  X,
} from "lucide-react";

function AdminReviews() {
  const [reviews, setReviews] = useState(() =>
    JSON.parse(localStorage.getItem("elan-reviews") || "[]"),
  );

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [editingIndex, setEditingIndex] = useState(null);
  const [editForm, setEditForm] = useState({});

  const products = JSON.parse(localStorage.getItem("elan-products") || "[]");

  const saveReviews = (updated) => {
    setReviews(updated);
    localStorage.setItem("elan-reviews", JSON.stringify(updated));
  };

  const deleteReview = (index) => {
    if (!window.confirm("Are you sure you want to delete this review?")) {
      return;
    }

    saveReviews(reviews.filter((_, i) => i !== index));
  };

  const startEdit = (index) => {
    setEditingIndex(index);
    setEditForm({ ...reviews[index] });
  };

  const saveEdit = (e) => {
    e.preventDefault();

    const updated = [...reviews];
    updated[editingIndex] = { ...editForm };

    saveReviews(updated);
    setEditingIndex(null);
    setEditForm({});
  };

  const toggleHomepage = (index) => {
    const updated = [...reviews];
    updated[index] = {
      ...updated[index],
      showOnHome: updated[index].showOnHome === false,
    };

    saveReviews(updated);
  };

  const getProductName = (productId) => {
    const product = products.find(
      (item) => String(item.id) === String(productId),
    );

    return product?.name || `Product #${productId}`;
  };

  const filteredReviews = reviews
    .map((review, index) => ({ ...review, originalIndex: index }))
    .reverse()
    .filter((review) => {
      const matchesSearch =
        (review.customerName || "")
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        (review.reviewText || "").toLowerCase().includes(search.toLowerCase());

      const matchesRating =
        filter === "All" || String(review.rating) === filter;

      return matchesSearch && matchesRating;
    });

  return (
    <main className="admin-reviews-page">
      <div className="admin-reviews-heading">
        <div>
          <p>ÉLAN STUDIO / MANAGEMENT</p>
          <h1>Customer Reviews</h1>
          <span>Edit, delete and manage homepage reviews.</span>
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

        {editingIndex !== null && (
          <form className="admin-review-edit-form" onSubmit={saveEdit}>
            <h2>Edit Review</h2>

            <label>Customer Name</label>
            <input
              value={editForm.customerName || ""}
              onChange={(e) =>
                setEditForm({ ...editForm, customerName: e.target.value })
              }
            />

            <label>Rating</label>
            <select
              value={editForm.rating || 5}
              onChange={(e) =>
                setEditForm({ ...editForm, rating: Number(e.target.value) })
              }
            >
              {[5, 4, 3, 2, 1].map((rating) => (
                <option key={rating} value={rating}>
                  {rating} Stars
                </option>
              ))}
            </select>

            <label>Review Text</label>
            <textarea
              value={editForm.reviewText || ""}
              onChange={(e) =>
                setEditForm({ ...editForm, reviewText: e.target.value })
              }
              required
            />

            <label>City</label>
            <input
              value={editForm.city || ""}
              onChange={(e) =>
                setEditForm({ ...editForm, city: e.target.value })
              }
            />

            <div className="admin-review-edit-actions">
              <button type="submit">
                <Save size={16} /> Save Review
              </button>
              <button type="button" onClick={() => setEditingIndex(null)}>
                <X size={16} /> Cancel
              </button>
            </div>
          </form>
        )}

        {filteredReviews.length === 0 ? (
          <div className="admin-reviews-empty">
            <MessageSquare size={35} />
            <h3>No reviews found</h3>
            <p>Customer reviews will appear here.</p>
          </div>
        ) : (
          <div className="admin-reviews-list">
            {filteredReviews.map((review) => (
              <div className="admin-review-card" key={review.originalIndex}>
                <div className="admin-review-top">
                  <div>
                    <h3>{review.customerName || "Customer"}</h3>
                    <span>{getProductName(review.productId)}</span>
                  </div>

                  <div className="admin-review-actions">
                    <button
                      onClick={() => startEdit(review.originalIndex)}
                      title="Edit Review"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      className="admin-review-delete"
                      onClick={() => deleteReview(review.originalIndex)}
                      title="Delete Review"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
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

                <label className="admin-review-home-toggle">
                  <input
                    type="checkbox"
                    checked={review.showOnHome !== false}
                    onChange={() => toggleHomepage(review.originalIndex)}
                  />
                  Show on Homepage
                </label>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminReviews;

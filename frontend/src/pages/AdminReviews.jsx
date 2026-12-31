import { useState, useEffect } from "react";

import {
  Search,
  Star,
  Trash2,
  MessageSquare,
  Pencil,
  Save,
  X,
  Check,
  Ban,
} from "lucide-react";

const REVIEWS_API = "http://localhost:5000/api/reviews";
const PRODUCTS_API = "http://localhost:5000/api/products";

function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [editingReviewId, setEditingReviewId] = useState(null);
  const [editForm, setEditForm] = useState({});

  // LOAD REVIEWS AND PRODUCTS FROM MONGODB
  useEffect(() => {
    const loadData = async () => {
      try {
        const [reviewsResponse, productsResponse] = await Promise.all([
          fetch(REVIEWS_API),
          fetch(PRODUCTS_API),
        ]);

        if (!reviewsResponse.ok || !productsResponse.ok) {
          throw new Error("Unable to load reviews or products.");
        }

        const reviewsData = await reviewsResponse.json();
        const productsData = await productsResponse.json();

        // Old reviews without status remain approved
        const loadedReviews = reviewsData.map((review) => ({
          ...review,
          reviewId: review._id,
          status: review.status || "approved",
        }));

        setReviews(loadedReviews);

        setProducts(
          productsData.map((product) => ({
            ...product,
            id: product.id ?? product._id,
          })),
        );

        setError("");
      } catch (apiError) {
        console.error("Load Reviews Error:", apiError);
        setError("Unable to connect to MongoDB.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // UPDATE REVIEW IN MONGODB
  const updateReview = async (reviewId, updatedData) => {
    const response = await fetch(`${REVIEWS_API}/${reviewId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updatedData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to update review.");
    }

    return data;
  };

  // APPROVE REVIEW
  const approveReview = async (reviewId) => {
    try {
      await updateReview(reviewId, {
        status: "approved",
        approvedAt: new Date().toISOString(),
      });

      setReviews((previousReviews) =>
        previousReviews.map((review) =>
          review.reviewId === reviewId
            ? { ...review, status: "approved" }
            : review,
        ),
      );

      alert("Review approved successfully!");
    } catch (apiError) {
      console.error("Approve Review Error:", apiError);
      alert("Unable to approve review. Please try again.");
    }
  };

  // REJECT REVIEW
  const rejectReview = async (reviewId) => {
    try {
      await updateReview(reviewId, {
        status: "rejected",
      });

      setReviews((previousReviews) =>
        previousReviews.map((review) =>
          review.reviewId === reviewId
            ? { ...review, status: "rejected" }
            : review,
        ),
      );

      alert("Review rejected successfully!");
    } catch (apiError) {
      console.error("Reject Review Error:", apiError);
      alert("Unable to reject review. Please try again.");
    }
  };

  // SAVE EDITED REVIEW
  const saveEdit = async (e) => {
    e.preventDefault();

    if (!editForm.customerName?.trim() || !editForm.reviewText?.trim()) {
      alert("Please fill in all required fields.");
      return;
    }

    try {
      const updatedData = {
        customerName: editForm.customerName.trim(),
        rating: Number(editForm.rating),
        reviewText: editForm.reviewText.trim(),
        city: editForm.city || "",
      };

      await updateReview(editingReviewId, updatedData);

      setReviews((previousReviews) =>
        previousReviews.map((review) =>
          review.reviewId === editingReviewId
            ? { ...review, ...updatedData }
            : review,
        ),
      );

      setEditingReviewId(null);
      setEditForm({});

      alert("Review updated successfully!");
    } catch (apiError) {
      console.error("Update Review Error:", apiError);
      alert("Unable to update review. Please try again.");
    }
  };

  // DELETE REVIEW
  const deleteReview = async (reviewId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this review?",
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${REVIEWS_API}/${reviewId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete review.");
      }

      setReviews((previousReviews) =>
        previousReviews.filter((review) => review.reviewId !== reviewId),
      );

      if (editingReviewId === reviewId) {
        setEditingReviewId(null);
        setEditForm({});
      }

      alert("Review deleted successfully!");
    } catch (apiError) {
      console.error("Delete Review Error:", apiError);
      alert("Unable to delete review. Please try again.");
    }
  };

  // OPEN EDIT FORM
  const startEdit = (review) => {
    setEditingReviewId(review.reviewId);

    setEditForm({
      customerName: review.customerName || "",
      rating: Number(review.rating) || 5,
      reviewText: review.reviewText || "",
      city: review.city || "",
    });
  };

  // SHOW OR HIDE REVIEW ON HOMEPAGE
  const toggleHomepage = async (review) => {
    const updatedValue = review.showOnHome === false;

    try {
      await updateReview(review.reviewId, {
        showOnHome: updatedValue,
      });

      setReviews((previousReviews) =>
        previousReviews.map((item) =>
          item.reviewId === review.reviewId
            ? { ...item, showOnHome: updatedValue }
            : item,
        ),
      );
    } catch (apiError) {
      console.error("Homepage Toggle Error:", apiError);
      alert("Unable to update homepage review setting.");
    }
  };

  // GET PRODUCT NAME
  const getProductName = (productId) => {
    const product = products.find(
      (item) => String(item.id) === String(productId),
    );

    return product?.name || `Product #${productId}`;
  };

  // SEARCH, RATING AND STATUS FILTERS
  const filteredReviews = reviews.filter((review) => {
    const matchesSearch =
      (review.customerName || "")
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      (review.reviewText || "").toLowerCase().includes(search.toLowerCase());

    const matchesRating = filter === "All" || String(review.rating) === filter;

    const currentStatus = review.status || "approved";

    const matchesStatus =
      statusFilter === "All" || currentStatus === statusFilter;

    return matchesSearch && matchesRating && matchesStatus;
  });

  const pendingCount = reviews.filter(
    (review) => review.status === "pending",
  ).length;

  const approvedCount = reviews.filter(
    (review) => review.status === "approved" || !review.status,
  ).length;

  const rejectedCount = reviews.filter(
    (review) => review.status === "rejected",
  ).length;

  return (
    <main className="admin-reviews-page">
      <div className="admin-reviews-heading">
        <div>
          <h1>Customer Reviews</h1>
          <span>Review, approve and manage customer feedback.</span>
        </div>

        <div className="admin-reviews-count">
          <MessageSquare size={22} />

          <div>
            <strong>{reviews.length}</strong>
            <span>Total Reviews</span>
          </div>
        </div>
      </div>

      {/* REVIEW STATUS COUNTS */}
      <div className="admin-review-status-counts">
        <div>
          <strong>{pendingCount}</strong>
          <span>Pending</span>
        </div>

        <div>
          <strong>{approvedCount}</strong>
          <span>Approved</span>
        </div>

        <div>
          <strong>{rejectedCount}</strong>
          <span>Rejected</span>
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

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {/* EDIT FORM */}
        {editingReviewId !== null && (
          <form className="admin-review-edit-form" onSubmit={saveEdit}>
            <h2>Edit Review</h2>

            <label>Customer Name</label>

            <input
              value={editForm.customerName || ""}
              onChange={(e) =>
                setEditForm({
                  ...editForm,
                  customerName: e.target.value,
                })
              }
              required
            />

            <label>Rating</label>

            <select
              value={editForm.rating || 5}
              onChange={(e) =>
                setEditForm({
                  ...editForm,
                  rating: Number(e.target.value),
                })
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
                setEditForm({
                  ...editForm,
                  reviewText: e.target.value,
                })
              }
              required
            />

            <label>City</label>

            <input
              value={editForm.city || ""}
              onChange={(e) =>
                setEditForm({
                  ...editForm,
                  city: e.target.value,
                })
              }
            />

            <div className="admin-review-edit-actions">
              <button type="submit">
                <Save size={16} />
                Save Review
              </button>

              <button
                type="button"
                onClick={() => {
                  setEditingReviewId(null);
                  setEditForm({});
                }}
              >
                <X size={16} />
                Cancel
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <p>Loading reviews...</p>
        ) : error ? (
          <p className="admin-login-error">{error}</p>
        ) : filteredReviews.length === 0 ? (
          <div className="admin-reviews-empty">
            <MessageSquare size={35} />
            <h3>No reviews found</h3>
            <p>Customer reviews will appear here.</p>
          </div>
        ) : (
          <div className="admin-reviews-list">
            {filteredReviews.map((review) => {
              const currentStatus = review.status || "approved";

              return (
                <div className="admin-review-card" key={review.reviewId}>
                  <div className="admin-review-top">
                    <div>
                      <h3>{review.customerName || "Customer"}</h3>
                      <span>{getProductName(review.productId)}</span>
                    </div>

                    <div className="admin-review-actions">
                      <button
                        type="button"
                        onClick={() => startEdit(review)}
                        title="Edit Review"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        className="admin-review-delete"
                        onClick={() => deleteReview(review.reviewId)}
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
                        fill={
                          star <= Number(review.rating) ? "#ed4777" : "none"
                        }
                        color={
                          star <= Number(review.rating) ? "#ed4777" : "#ccc"
                        }
                      />
                    ))}
                  </div>

                  <p className="admin-review-text">{review.reviewText}</p>

                  <span className="admin-review-date">
                    {review.date || "Date not available"}
                  </span>

                  <p className="admin-review-status">
                    Status: <strong>{currentStatus.toUpperCase()}</strong>
                  </p>

                  {/* APPROVAL BUTTONS */}
                  {currentStatus !== "approved" && (
                    <button
                      type="button"
                      onClick={() => approveReview(review.reviewId)}
                    >
                      <Check size={16} />
                      Approve
                    </button>
                  )}

                  {currentStatus !== "rejected" && (
                    <button
                      type="button"
                      onClick={() => rejectReview(review.reviewId)}
                    >
                      <Ban size={16} />
                      Reject
                    </button>
                  )}

                  {/* HOMEPAGE SETTING */}
                  <label className="admin-review-home-toggle">
                    <input
                      type="checkbox"
                      checked={review.showOnHome !== false}
                      onChange={() => toggleHomepage(review)}
                    />
                    Show on Homepage
                  </label>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminReviews;

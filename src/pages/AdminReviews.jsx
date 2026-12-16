import { useState, useEffect } from "react";

import {
  Search,
  Star,
  Trash2,
  MessageSquare,
  Pencil,
  Save,
  X,
} from "lucide-react";

import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../Config/firebase";

function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [editingReviewId, setEditingReviewId] = useState(null);
  const [editForm, setEditForm] = useState({});

  // Load reviews and products from Firebase
  useEffect(() => {
    let active = true;

    let unsubscribeReviews;
    let unsubscribeProducts;

    const loadData = async () => {
      try {
        const reviewsRef = collection(db, "reviews");

        const migrationRef = doc(db, "appMetadata", "reviewsMigration");

        // Check existing reviews and migration record
        const [reviewsSnapshot, migrationSnapshot] = await Promise.all([
          getDocs(reviewsRef),
          getDoc(migrationRef),
        ]);

        // One-time migration from old LocalStorage reviews
        if (!migrationSnapshot.exists()) {
          if (reviewsSnapshot.empty) {
            let oldReviews = [];

            try {
              oldReviews = JSON.parse(
                localStorage.getItem("elan-reviews") || "[]",
              );
            } catch {
              oldReviews = [];
            }

            if (Array.isArray(oldReviews) && oldReviews.length > 0) {
              const batch = writeBatch(db);

              oldReviews.forEach((review, index) => {
                const reviewId = String(review.id ?? `${Date.now()}_${index}`);

                batch.set(doc(db, "reviews", reviewId), {
                  ...review,
                });
              });

              await batch.commit();
            }
          }

          await setDoc(migrationRef, {
            completed: true,
            completedAt: serverTimestamp(),
          });
        }

        if (!active) return;

        // Real-time reviews listener
        unsubscribeReviews = onSnapshot(
          reviewsRef,
          (snapshot) => {
            const loadedReviews = snapshot.docs.map((item) => ({
              ...item.data(),
              firestoreId: item.id,
            }));

            setReviews(loadedReviews.reverse());
            setLoading(false);
            setError("");
          },
          (firebaseError) => {
            console.log("Reviews Listener Error:", firebaseError);

            setError("Unable to load customer reviews.");
            setLoading(false);
          },
        );

        // Real-time products listener
        unsubscribeProducts = onSnapshot(
          collection(db, "products"),
          (snapshot) => {
            const loadedProducts = snapshot.docs.map((item) => ({
              ...item.data(),
              id: item.data().id ?? item.id,
            }));

            setProducts(loadedProducts);
          },
          (firebaseError) => {
            console.log("Products Listener Error:", firebaseError);
          },
        );
      } catch (firebaseError) {
        console.log("Load Reviews Error:", firebaseError);

        if (active) {
          setError(
            firebaseError.code === "permission-denied"
              ? "Firebase permission denied. Check Firestore Rules."
              : "Unable to connect to Firebase.",
          );

          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      active = false;

      if (unsubscribeReviews) {
        unsubscribeReviews();
      }

      if (unsubscribeProducts) {
        unsubscribeProducts();
      }
    };
  }, []);

  // Save edited review in Firebase
  const saveEdit = async (e) => {
    e.preventDefault();

    if (!editForm.customerName?.trim() || !editForm.reviewText?.trim()) {
      alert("Please fill in all required fields.");
      return;
    }

    try {
      const reviewRef = doc(db, "reviews", editingReviewId);

      await updateDoc(reviewRef, {
        customerName: editForm.customerName.trim(),
        rating: Number(editForm.rating),
        reviewText: editForm.reviewText.trim(),
        city: editForm.city || "",
      });

      setEditingReviewId(null);
      setEditForm({});

      alert("Review updated successfully!");
    } catch (firebaseError) {
      console.log("Update Review Error:", firebaseError);
      alert("Unable to update review. Please try again.");
    }
  };

  // Delete review from Firebase
  const deleteReview = async (reviewId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this review?",
    );

    if (!confirmDelete) return;

    try {
      await deleteDoc(doc(db, "reviews", reviewId));

      if (editingReviewId === reviewId) {
        setEditingReviewId(null);
        setEditForm({});
      }

      alert("Review deleted successfully!");
    } catch (firebaseError) {
      console.log("Delete Review Error:", firebaseError);
      alert("Unable to delete review. Please try again.");
    }
  };

  // Open review edit form
  const startEdit = (review) => {
    setEditingReviewId(review.firestoreId);

    setEditForm({
      customerName: review.customerName || "",
      rating: Number(review.rating) || 5,
      reviewText: review.reviewText || "",
      city: review.city || "",
    });
  };

  // Show or hide review on homepage
  const toggleHomepage = async (review) => {
    try {
      await updateDoc(doc(db, "reviews", review.firestoreId), {
        showOnHome: review.showOnHome === false,
      });
    } catch (firebaseError) {
      console.log("Homepage Toggle Error:", firebaseError);
      alert("Unable to update homepage review setting.");
    }
  };

  // Get product name from Firebase products
  const getProductName = (productId) => {
    const product = products.find(
      (item) => String(item.id) === String(productId),
    );

    return product?.name || `Product #${productId}`;
  };

  // Search and rating filter
  const filteredReviews = reviews.filter((review) => {
    const matchesSearch =
      (review.customerName || "")
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      (review.reviewText || "").toLowerCase().includes(search.toLowerCase());

    const matchesRating = filter === "All" || String(review.rating) === filter;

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
            {filteredReviews.map((review) => (
              <div className="admin-review-card" key={review.firestoreId}>
                <div className="admin-review-top">
                  <div>
                    <h3>{review.customerName || "Customer"}</h3>

                    <span>{getProductName(review.productId)}</span>
                  </div>

                  <div className="admin-review-actions">
                    <button
                      onClick={() => startEdit(review)}
                      title="Edit Review"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      className="admin-review-delete"
                      onClick={() => deleteReview(review.firestoreId)}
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
                    onChange={() => toggleHomepage(review)}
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

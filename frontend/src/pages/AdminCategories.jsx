import { useEffect, useState } from "react";

import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../Config/firebase";

const defaultCategories = [
  {
    id: "clothing",
    name: "Clothing",
    image: "",
  },
  {
    id: "bags",
    name: "Bags",
    image: "",
  },
  {
    id: "shoes",
    name: "Shoes",
    image: "",
  },
  {
    id: "accessories",
    name: "Accessories",
    image: "",
  },
];

const createCategoryId = (name) => {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
};

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);

  const [name, setName] = useState("");
  const [image, setImage] = useState("");

  const [editId, setEditId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [error, setError] = useState("");

  // Initialize default categories if collection is empty
  useEffect(() => {
    const initializeCategories = async () => {
      try {
        const categoriesRef = collection(db, "categories");
        const snapshot = await getDocs(categoriesRef);

        if (snapshot.empty) {
          const batch = writeBatch(db);

          defaultCategories.forEach((category) => {
            batch.set(doc(db, "categories", category.id), {
              name: category.name,
              image: category.image,
              createdAt: serverTimestamp(),
            });
          });

          await batch.commit();
        }
      } catch (err) {
        console.log("Category Initialization Error:", err);
        setError("Unable to initialize categories.");
      }
    };

    initializeCategories();
  }, []);

  // Load categories in real time
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "categories"),
      (snapshot) => {
        const loadedCategories = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        setCategories(loadedCategories);
        setLoading(false);
        setError("");
      },
      (err) => {
        console.log("Categories Error:", err);
        setError("Unable to load categories.");
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  // Load products in real time
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        const loadedProducts = snapshot.docs.map((item) => ({
          ...item.data(),
          firestoreId: item.id,
        }));

        setProducts(loadedProducts);
      },
      (err) => {
        console.log("Products Error:", err);
      },
    );

    return () => unsubscribe();
  }, []);

  // Upload category image to Cloudinary
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setError("");

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      setError("Cloudinary configuration is missing.");
      e.target.value = "";
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    const formData = new FormData();

    formData.append("file", file);
    formData.append("upload_preset", uploadPreset);
    formData.append("folder", "elan_categories");

    const xhr = new XMLHttpRequest();

    xhr.open(
      "POST",
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    );

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const progress = Math.round((event.loaded / event.total) * 100);

        setUploadProgress(progress);
      }
    };

    xhr.onload = () => {
      try {
        const response = JSON.parse(xhr.responseText);

        if (xhr.status >= 200 && xhr.status < 300) {
          setImage(response.secure_url);
          setUploadProgress(100);
        } else {
          setError(response.error?.message || "Image upload failed.");
        }
      } catch (err) {
        console.log("Cloudinary Response Error:", err);
        setError("Unable to process uploaded image.");
      } finally {
        setUploading(false);
      }
    };

    xhr.onerror = () => {
      setError("Image upload failed. Please check your internet.");
      setUploading(false);
    };

    xhr.send(formData);
    e.target.value = "";
  };

  // Add or update category
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      alert("Please enter a category name.");
      return;
    }

    if (uploading) {
      alert("Please wait until image upload finishes.");
      return;
    }

    const trimmedName = name.trim();

    const duplicate = categories.some(
      (category) =>
        category.name.toLowerCase() === trimmedName.toLowerCase() &&
        category.id !== editId,
    );

    if (duplicate) {
      alert("This category already exists.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      if (editId) {
        const oldCategory = categories.find(
          (category) => category.id === editId,
        );

        if (!oldCategory) {
          throw new Error("Category not found.");
        }

        const affectedProducts = products.filter(
          (product) => product.category === oldCategory.name,
        );

        const chunkSize = 450;

        if (affectedProducts.length === 0) {
          await updateDoc(doc(db, "categories", editId), {
            name: trimmedName,
            image: image.trim(),
            updatedAt: serverTimestamp(),
          });
        } else {
          for (let i = 0; i < affectedProducts.length; i += chunkSize) {
            const batch = writeBatch(db);

            if (i === 0) {
              batch.update(doc(db, "categories", editId), {
                name: trimmedName,
                image: image.trim(),
                updatedAt: serverTimestamp(),
              });
            }

            const currentChunk = affectedProducts.slice(i, i + chunkSize);

            currentChunk.forEach((product) => {
              batch.update(doc(db, "products", product.firestoreId), {
                category: trimmedName,
              });
            });

            await batch.commit();
          }
        }

        alert("Category updated successfully!");
      } else {
        const id = createCategoryId(trimmedName);

        if (!id) {
          alert("Please enter a valid category name.");
          return;
        }

        await setDoc(doc(db, "categories", id), {
          name: trimmedName,
          image: image.trim(),
          createdAt: serverTimestamp(),
        });

        alert("New category added successfully!");
      }

      resetForm();
    } catch (err) {
      console.log("Save Category Error:", err);
      setError("Unable to save category. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // Edit category
  const handleEdit = (category) => {
    setName(category.name);
    setImage(category.image || "");
    setEditId(category.id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete category
  const handleDelete = async (category) => {
    const usedProducts = products.filter(
      (product) => product.category === category.name,
    );

    if (usedProducts.length > 0) {
      alert(
        `This category contains ${usedProducts.length} products. Move these products to another category before deleting it.`,
      );
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${category.name}?`,
    );

    if (!confirmed) return;

    try {
      await deleteDoc(doc(db, "categories", category.id));

      if (editId === category.id) {
        resetForm();
      }

      alert("Category deleted successfully!");
    } catch (err) {
      console.log("Delete Category Error:", err);
      setError("Unable to delete category.");
    }
  };

  // Reset form
  const resetForm = () => {
    setName("");
    setImage("");
    setEditId(null);
    setUploadProgress(0);
    setError("");
  };

  return (
    <main className="admin-categories-page">
      <div className="admin-heading">
        <h2>Category Management</h2>
      </div>

      {/* CATEGORY FORM */}
      <section className="admin-form-section">
        <h3>{editId ? "Edit Category" : "Add New Category"}</h3>

        <form onSubmit={handleSubmit} className="admin-product-form">
          <input
            type="text"
            placeholder="Category Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          {/* CLOUDINARY IMAGE UPLOAD */}
          <div className="admin-category-image-upload">
            <label>Category Image</label>

            <label
              htmlFor="category-image"
              className="admin-category-upload-btn"
            >
              {uploading ? "Uploading Image..." : "Choose Category Image"}
            </label>

            <input
              id="category-image"
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              disabled={uploading}
              hidden
            />

            <small>Upload JPG, PNG or WEBP. Maximum size 5 MB.</small>

            {uploading && (
              <div className="admin-category-progress">
                <div>
                  <span>Uploading...</span>
                  <span>{uploadProgress}%</span>
                </div>

                <div className="admin-category-progress-track">
                  <div
                    className="admin-category-progress-fill"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {image && (
              <div className="admin-category-image-preview">
                <img src={image} alt="Category preview" />

                <button
                  type="button"
                  onClick={() => setImage("")}
                  disabled={uploading}
                >
                  Remove Image
                </button>
              </div>
            )}
          </div>

          {error && <p className="admin-login-error">{error}</p>}

          <div className="admin-form-buttons">
            <button
              type="submit"
              className="admin-save-btn"
              disabled={saving || uploading}
            >
              {saving
                ? "Saving..."
                : editId
                  ? "Update Category"
                  : "Add Category"}
            </button>

            {editId && (
              <button
                type="button"
                className="admin-cancel-btn"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {/* CATEGORY LIST */}
      <section className="admin-products-list">
        <div className="admin-list-heading">
          <h3>All Categories</h3>
          <span>{categories.length} Categories</span>
        </div>

        {error && <p className="admin-login-error">{error}</p>}

        {loading ? (
          <p>Loading categories...</p>
        ) : categories.length === 0 ? (
          <p>No categories available.</p>
        ) : (
          <div className="admin-product-grid">
            {categories.map((category) => {
              const count = products.filter(
                (product) => product.category === category.name,
              ).length;

              return (
                <div className="admin-product-card" key={category.id}>
                  {category.image && (
                    <img src={category.image} alt={category.name} />
                  )}

                  <div className="admin-product-info">
                    <h4>{category.name}</h4>

                    <p>{count} Products</p>

                    <div className="admin-product-actions">
                      <button onClick={() => handleEdit(category)}>Edit</button>

                      <button onClick={() => handleDelete(category)}>
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminCategories;

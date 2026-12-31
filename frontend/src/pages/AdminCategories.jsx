import { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api";

const getCategoryId = (category) => category._id || category.id;

const getProductId = (product) => product._id || product.id;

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

  // Load categories and products from MongoDB
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [categoriesResponse, productsResponse] = await Promise.all([
        fetch(`${API_URL}/categories`),
        fetch(`${API_URL}/products`),
      ]);

      if (!categoriesResponse.ok || !productsResponse.ok) {
        throw new Error("Unable to load categories or products.");
      }

      const [categoriesData, productsData] = await Promise.all([
        categoriesResponse.json(),
        productsResponse.json(),
      ]);

      setCategories(Array.isArray(categoriesData) ? categoriesData : []);

      setProducts(Array.isArray(productsData) ? productsData : []);
    } catch (err) {
      console.error("Category Fetch Error:", err);
      setError("Unable to load categories. Please refresh the page.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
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
        console.error("Cloudinary Response Error:", err);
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
        category.name?.toLowerCase() === trimmedName.toLowerCase() &&
        String(getCategoryId(category)) !== String(editId),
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
          (category) => String(getCategoryId(category)) === String(editId),
        );

        if (!oldCategory) {
          throw new Error("Category not found.");
        }

        const categoryResponse = await fetch(
          `${API_URL}/categories/${editId}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              name: trimmedName,
              image: image.trim(),
              updatedAt: new Date().toISOString(),
            }),
          },
        );

        if (!categoryResponse.ok) {
          const data = await categoryResponse.json();
          throw new Error(data.message || "Unable to update category.");
        }

        // Update category name in all related products
        const affectedProducts = products.filter(
          (product) => product.category === oldCategory.name,
        );

        const updateResults = await Promise.all(
          affectedProducts.map(async (product) => {
            const productId = getProductId(product);

            if (!productId) {
              throw new Error(
                `Product ID missing for ${product.name || "a product"}.`,
              );
            }

            const response = await fetch(`${API_URL}/products/${productId}`, {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                category: trimmedName,
              }),
            });

            if (!response.ok) {
              throw new Error(
                `Unable to update product: ${product.name || productId}`,
              );
            }

            return response;
          }),
        );

        console.log("Updated related products:", updateResults.length);

        alert("Category updated successfully!");
      } else {
        const categoryResponse = await fetch(`${API_URL}/categories`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: trimmedName,
            image: image.trim(),
            createdAt: new Date().toISOString(),
          }),
        });

        if (!categoryResponse.ok) {
          const data = await categoryResponse.json();
          throw new Error(data.message || "Unable to add category.");
        }

        alert("New category added successfully!");
      }

      resetForm();
      await fetchData();
    } catch (err) {
      console.error("Save Category Error:", err);
      setError(err.message || "Unable to save category. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // Edit category
  const handleEdit = (category) => {
    setName(category.name || "");
    setImage(category.image || "");
    setEditId(getCategoryId(category));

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
      setError("");

      const categoryId = getCategoryId(category);

      const response = await fetch(`${API_URL}/categories/${categoryId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Unable to delete category.");
      }

      if (String(editId) === String(categoryId)) {
        resetForm();
      }

      await fetchData();

      alert("Category deleted successfully!");
    } catch (err) {
      console.error("Delete Category Error:", err);
      setError(err.message || "Unable to delete category.");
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
                <div
                  className="admin-product-card"
                  key={getCategoryId(category)}
                >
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

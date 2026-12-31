import { useState, useEffect } from "react";
import { Upload, X } from "lucide-react";

const PRODUCTS_API = "http://localhost:5000/api/products";
const CATEGORIES_API = "http://localhost:5000/api/categories";

const initialForm = {
  name: "",
  category: "Clothing",
  price: "",
  discountPercent: "0",
  image: "",
  images: [],
  description: "",
  tags: [],
  stock: "10",
  sizesText: "",
  colorsText: "",
  featured: false,
  showOnStore: true,
};

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(initialForm);

  const [tagInput, setTagInput] = useState("");
  const [editId, setEditId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

  const categoryNames =
    categories.length > 0
      ? categories
          .filter((category) => category.isHidden !== true)
          .map((category) => category.name)
          .filter(Boolean)
      : [
          ...new Set(
            products.map((product) => product.category).filter(Boolean),
          ),
        ];

  // LOAD PRODUCTS AND CATEGORIES FROM MONGODB
  const loadData = async () => {
    try {
      const [productsResponse, categoriesResponse] = await Promise.all([
        fetch(PRODUCTS_API),
        fetch(CATEGORIES_API),
      ]);

      if (!productsResponse.ok) {
        throw new Error("Unable to load products.");
      }

      if (!categoriesResponse.ok) {
        throw new Error("Unable to load categories.");
      }

      const productsData = await productsResponse.json();
      const categoriesData = await categoriesResponse.json();

      const loadedProducts = productsData.map((product) => ({
        ...product,
        id: product.id ?? product._id,
        discountPercent: Number(product.discountPercent || 0),
        stock: Number(product.stock ?? 10),
        sizes: Array.isArray(product.sizes) ? product.sizes : [],
        colors: Array.isArray(product.colors) ? product.colors : [],
        tags: Array.isArray(product.tags)
          ? product.tags
          : product.tag
            ? [product.tag]
            : [],
        featured: product.featured === true || product.isFeatured === true,
        showOnStore: product.showOnStore !== false && product.isHidden !== true,
        images:
          Array.isArray(product.images) && product.images.length > 0
            ? product.images
            : product.image
              ? [product.image]
              : [],
      }));

      setProducts(loadedProducts);
      setCategories(categoriesData);
      setError("");
    } catch (apiError) {
      console.error("Load Products Error:", apiError);
      setError("Unable to connect to MongoDB. Please check your backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // SET FIRST AVAILABLE CATEGORY
  useEffect(() => {
    if (editId !== null || categoryNames.length === 0) return;

    if (!categoryNames.includes(form.category)) {
      setForm((previous) => ({
        ...previous,
        category: categoryNames[0],
      }));
    }
  }, [categories, products, editId, form.category]);

  // CLOUDINARY MULTIPLE IMAGE UPLOAD
  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";

    if (files.length === 0) return;

    if (!cloudName || !uploadPreset) {
      setError(
        "Cloudinary configuration missing. Please check your .env file.",
      );
      return;
    }

    if (files.some((file) => !file.type.startsWith("image/"))) {
      setError("Please select image files only.");
      return;
    }

    if (files.some((file) => file.size > 5 * 1024 * 1024)) {
      setError("Each image must be smaller than 5 MB.");
      return;
    }

    const totalBytes = files.reduce((total, file) => total + file.size, 0);
    let completedBytes = 0;

    setUploading(true);
    setUploadProgress(0);
    setError("");

    try {
      const uploadPromises = files.map((file) => {
        return new Promise((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          const data = new FormData();

          data.append("file", file);
          data.append("upload_preset", uploadPreset);
          data.append("folder", "elan_products");

          xhr.open(
            "POST",
            `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
          );

          xhr.upload.addEventListener("progress", (event) => {
            if (event.lengthComputable) {
              const currentTotal = completedBytes + event.loaded;

              setUploadProgress(
                Math.min(99, Math.round((currentTotal / totalBytes) * 100)),
              );
            }
          });

          xhr.onload = () => {
            let response;

            try {
              response = JSON.parse(xhr.responseText);
            } catch {
              reject(new Error("Invalid Cloudinary response."));
              return;
            }

            if (xhr.status >= 200 && xhr.status < 300 && response.secure_url) {
              completedBytes += file.size;
              resolve(response.secure_url);
            } else {
              reject(
                new Error(response.error?.message || "Image upload failed."),
              );
            }
          };

          xhr.onerror = () => {
            reject(new Error("Network error while uploading image."));
          };

          xhr.send(data);
        });
      });

      const uploadedUrls = await Promise.all(uploadPromises);

      setForm((previous) => ({
        ...previous,
        images: [...new Set([...previous.images, ...uploadedUrls])],
        image: previous.images[0] || uploadedUrls[0] || "",
      }));

      setUploadProgress(100);
      setError("");
    } catch (uploadError) {
      console.log("Cloudinary Upload Error:", uploadError);
      setError(uploadError.message || "Unable to upload images.");
    } finally {
      setUploading(false);
    }
  };

  // REMOVE IMAGE
  const handleRemoveImage = (indexToRemove) => {
    setForm((previous) => {
      const remainingImages = previous.images.filter(
        (_, index) => index !== indexToRemove,
      );

      return {
        ...previous,
        images: remainingImages,
        image: remainingImages[0] || "",
      };
    });
  };

  // ADD TAG
  const handleAddTag = () => {
    const newTag = tagInput.trim().toUpperCase();

    if (!newTag) return;

    const alreadyExists = form.tags.some(
      (tag) => tag.toLowerCase() === newTag.toLowerCase(),
    );

    if (alreadyExists) {
      setTagInput("");
      return;
    }

    setForm((previous) => ({
      ...previous,
      tags: [...previous.tags, newTag],
    }));

    setTagInput("");
  };

  const handleTagKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddTag();
    }
  };

  // REMOVE TAG
  const handleRemoveTag = (tagToRemove) => {
    setForm((previous) => ({
      ...previous,
      tags: previous.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  // PRICE PREVIEW
  const originalPrice = Number(form.price || 0);
  const discount = Number(form.discountPercent || 0);

  const previewPrice =
    originalPrice > 0 && discount >= 0 && discount <= 100
      ? originalPrice * (1 - discount / 100)
      : originalPrice;

  // RESET FORM
  const resetForm = () => {
    setForm({
      ...initialForm,
      category: categoryNames[0] || "Clothing",
    });

    setTagInput("");
    setEditId(null);
    setUploadProgress(0);
  };

  // ADD OR UPDATE PRODUCT IN MONGODB
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (uploading) {
      alert("Please wait until image uploads are complete.");
      return;
    }

    if (!form.name.trim() || !form.price || !form.image || !form.category) {
      alert("Please fill in all required fields and upload a main image.");
      return;
    }

    const price = Number(form.price);
    const discountValue = Number(form.discountPercent);
    const stockValue = Number(form.stock);

    if (!Number.isFinite(price) || price <= 0) {
      alert("Please enter a valid product price.");
      return;
    }

    if (
      !Number.isFinite(discountValue) ||
      discountValue < 0 ||
      discountValue > 100
    ) {
      alert("Discount must be between 0 and 100.");
      return;
    }

    if (!Number.isInteger(stockValue) || stockValue < 0) {
      alert("Stock must be a whole number and cannot be negative.");
      return;
    }

    const sizes = [
      ...new Set(
        form.sizesText
          .split(",")
          .map((size) => size.trim())
          .filter(Boolean),
      ),
    ];

    const colors = [
      ...new Set(
        form.colorsText
          .split(",")
          .map((color) => color.trim())
          .filter(Boolean),
      ),
    ];

    setSaving(true);
    setError("");

    try {
      const productData = {
        ...(editId !== null ? { id: editId } : { id: Date.now() }),
        name: form.name.trim(),
        category: form.category,
        price,
        discountPercent: discountValue,
        image: form.images[0],
        images: form.images,
        description: form.description.trim(),
        tags: form.tags,
        stock: stockValue,
        sizes,
        colors,
        featured: form.featured,
        isFeatured: form.featured,
        showOnStore: form.showOnStore,
        isHidden: !form.showOnStore,
      };

      const isEditing = editId !== null;

      const response = await fetch(
        isEditing ? `${PRODUCTS_API}/${editId}` : PRODUCTS_API,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(productData),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save product.");
      }

      await loadData();
      resetForm();

      alert(
        isEditing
          ? "Product updated successfully!"
          : "Product added successfully!",
      );
    } catch (apiError) {
      console.error("Save Product Error:", apiError);
      setError(apiError.message || "Unable to save product. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // EDIT PRODUCT
  const handleEdit = (product) => {
    const oldTags = Array.isArray(product.tags)
      ? product.tags
      : product.tag
        ? [product.tag]
        : [];

    const productImages =
      Array.isArray(product.images) && product.images.length > 0
        ? product.images
        : product.image
          ? [product.image]
          : [];

    setForm({
      name: product.name || "",
      category: product.category || "",
      price: product.price ?? "",
      discountPercent: String(product.discountPercent || 0),
      image: productImages[0] || "",
      images: productImages,
      description: product.description || "",
      tags: oldTags,
      stock: String(product.stock ?? 10),
      sizesText: Array.isArray(product.sizes) ? product.sizes.join(", ") : "",
      colorsText: Array.isArray(product.colors)
        ? product.colors.join(", ")
        : "",
      featured: product.featured === true || product.isFeatured === true,
      showOnStore: product.showOnStore !== false && product.isHidden !== true,
    });

    setTagInput("");
    setEditId(product._id || product.id);
    setUploadProgress(0);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // DELETE PRODUCT FROM MONGODB
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?",
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${PRODUCTS_API}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete product.");
      }

      setProducts((previous) =>
        previous.filter(
          (product) => String(product._id || product.id) !== String(id),
        ),
      );

      if (String(editId) === String(id)) {
        resetForm();
      }

      alert("Product deleted successfully!");
    } catch (apiError) {
      console.error("Delete Product Error:", apiError);
      setError(apiError.message || "Unable to delete product.");
    }
  };

  // HIDE OR SHOW PRODUCT
  const handleToggleVisibility = async (product) => {
    const currentlyVisible =
      product.showOnStore !== false && product.isHidden !== true;

    const updatedVisibility = !currentlyVisible;
    const productId = product._id || product.id;

    try {
      const response = await fetch(`${PRODUCTS_API}/${productId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          showOnStore: updatedVisibility,
          isHidden: !updatedVisibility,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to change visibility.");
      }

      setProducts((previous) =>
        previous.map((item) =>
          String(item._id || item.id) === String(productId)
            ? {
                ...item,
                showOnStore: updatedVisibility,
                isHidden: !updatedVisibility,
              }
            : item,
        ),
      );

      alert(
        currentlyVisible
          ? "Product hidden from store."
          : "Product is now visible on store.",
      );
    } catch (apiError) {
      console.error("Product Visibility Error:", apiError);
      setError(apiError.message || "Unable to change product visibility.");
    }
  };

  return (
    <main className="admin-products-page">
      <div className="admin-heading">
        <h2>Product Management</h2>
      </div>

      {error && <p className="admin-login-error">{error}</p>}

      {/* PRODUCT FORM */}
      <section className="admin-form-section">
        <div className="admin-product-form-heading">
          <div>
            <h3>{editId !== null ? "Edit Product" : "Add New Product"}</h3>
            <p>Enter product details below.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="admin-product-form">
          <div className="admin-form-grid">
            {/* PRODUCT NAME */}
            <div className="admin-product-field">
              <label>Product Name *</label>
              <input
                type="text"
                placeholder="Enter product name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            {/* CATEGORY */}
            <div className="admin-product-field">
              <label>Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                required
                disabled={categoryNames.length === 0}
              >
                {categoryNames.length === 0 ? (
                  <option value="">No categories available</option>
                ) : (
                  categoryNames.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))
                )}
              </select>
            </div>

            {/* PRICE */}
            <div className="admin-product-field">
              <label>Product Price (Rs.) *</label>
              <input
                type="number"
                min="1"
                placeholder="Enter price"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
              />
            </div>

            {/* DISCOUNT */}
            <div className="admin-product-field">
              <label>Discount (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                placeholder="0"
                value={form.discountPercent}
                onChange={(e) =>
                  setForm({ ...form, discountPercent: e.target.value })
                }
              />

              {originalPrice > 0 && discount >= 0 && discount <= 100 && (
                <small className="admin-discount-preview">
                  {discount > 0
                    ? `Final Price: Rs. ${Math.round(previewPrice).toLocaleString("en-PK")} (${discount}% OFF)`
                    : "No discount applied"}
                </small>
              )}
            </div>

            {/* STOCK */}
            <div className="admin-product-field">
              <label>Available Stock</label>
              <input
                type="number"
                min="0"
                step="1"
                placeholder="Enter quantity"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                required
              />
            </div>

            {/* SIZES */}
            <div className="admin-product-field">
              <label>Available Sizes</label>
              <input
                type="text"
                placeholder="S, M, L, XL"
                value={form.sizesText}
                onChange={(e) =>
                  setForm({ ...form, sizesText: e.target.value })
                }
              />
            </div>

            {/* COLOURS */}
            <div className="admin-product-field">
              <label>Available Colours</label>
              <input
                type="text"
                placeholder="Black, White, Beige"
                value={form.colorsText}
                onChange={(e) =>
                  setForm({ ...form, colorsText: e.target.value })
                }
              />
            </div>

            {/* TAGS */}
            <div className="admin-product-field">
              <label>Product Tags</label>

              <div className="admin-tag-input-row">
                <input
                  type="text"
                  placeholder="Enter tag"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagKeyDown}
                />

                <button
                  type="button"
                  onClick={handleAddTag}
                  disabled={!tagInput.trim()}
                >
                  Add
                </button>
              </div>

              <div className="admin-selected-tags">
                {form.tags.length > 0 ? (
                  form.tags.map((tag) => (
                    <span className="admin-selected-tag" key={tag}>
                      {tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                      >
                        ×
                      </button>
                    </span>
                  ))
                ) : (
                  <small>No tags added yet.</small>
                )}
              </div>
            </div>

            {/* PRODUCT IMAGES */}
            <div className="admin-product-field admin-product-images-field">
              <label>Product Images *</label>

              <label className="admin-product-upload-btn">
                <Upload size={16} />
                {uploading ? "Uploading Images..." : "Choose Images"}

                <input
                  type="file"
                  accept="image/*"
                  multiple
                  hidden
                  onChange={handleImageUpload}
                  disabled={uploading}
                />
              </label>

              {uploading && (
                <div className="admin-upload-progress">
                  <p>Uploading images: {uploadProgress}%</p>
                  <div className="admin-upload-track">
                    <div style={{ width: `${uploadProgress}%` }} />
                  </div>
                </div>
              )}

              {form.images.length > 0 && (
                <div className="admin-image-preview-grid">
                  {form.images.map((image, index) => (
                    <div
                      className="admin-image-preview"
                      key={`${image}-${index}`}
                    >
                      <img
                        src={image}
                        alt={`Product ${index + 1}`}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />

                      <p>{index === 0 ? "Main Image" : `Image ${index + 1}`}</p>

                      <button
                        type="button"
                        onClick={() => handleRemoveImage(index)}
                        disabled={uploading}
                      >
                        <X size={14} />
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <small>Upload multiple images. Maximum 5 MB per image.</small>
            </div>

            {/* DESCRIPTION */}
            <div className="admin-product-field">
              <label>Product Description</label>
              <textarea
                rows="3"
                placeholder="Write product description..."
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </div>

            {/* OPTIONS */}
            <div className="admin-product-options">
              <label className="admin-product-option">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) =>
                    setForm({ ...form, featured: e.target.checked })
                  }
                />
                <span>Show in Featured Products</span>
              </label>

              <label className="admin-product-option">
                <input
                  type="checkbox"
                  checked={form.showOnStore}
                  onChange={(e) =>
                    setForm({ ...form, showOnStore: e.target.checked })
                  }
                />
                <span>Visible on Customer Website</span>
              </label>
            </div>
          </div>

          {/* BUTTONS */}
          <div className="admin-form-buttons">
            <button
              type="submit"
              className="admin-save-btn"
              disabled={saving || uploading || categoryNames.length === 0}
            >
              {uploading
                ? "Uploading Images..."
                : saving
                  ? "Saving..."
                  : editId !== null
                    ? "Update Product"
                    : "Add Product"}
            </button>

            {editId !== null && (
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

      {/* ALL PRODUCTS */}
      <section className="admin-products-list">
        <div className="admin-list-heading">
          <h3>All Products</h3>
          <span>{products.length} Products</span>
        </div>

        {loading ? (
          <p>Loading products...</p>
        ) : products.length === 0 ? (
          <p>No products available.</p>
        ) : (
          <div className="admin-product-grid">
            {products.map((product) => {
              const productTags = Array.isArray(product.tags)
                ? product.tags
                : product.tag
                  ? [product.tag]
                  : [];

              const productDiscount = Number(product.discountPercent || 0);

              const hasDiscount = productDiscount > 0 && productDiscount <= 100;

              const discountedPrice = Math.round(
                Number(product.price) * (1 - productDiscount / 100),
              );

              const isVisible =
                product.showOnStore !== false && product.isHidden !== true;

              const productStock = Number(product.stock ?? 10);

              return (
                <div
                  className="admin-product-card"
                  key={product._id || product.id}
                >
                  <img
                    src={product.image || "/images/clothing2.jpg"}
                    alt={product.name}
                    onError={(e) => {
                      e.currentTarget.src = "/images/clothing2.jpg";
                    }}
                  />

                  <div className="admin-product-info">
                    <p>{product.category}</p>
                    <h4>{product.name}</h4>

                    <div className="admin-product-prices">
                      {hasDiscount ? (
                        <>
                          <strong>
                            Rs. {discountedPrice.toLocaleString("en-PK")}
                          </strong>
                          <del>
                            Rs. {Number(product.price).toLocaleString("en-PK")}
                          </del>
                          <span>{productDiscount}% OFF</span>
                        </>
                      ) : (
                        <strong>
                          Rs. {Number(product.price).toLocaleString("en-PK")}
                        </strong>
                      )}
                    </div>

                    <p>Stock: {productStock}</p>

                    {product.images?.length > 1 && (
                      <p>Images: {product.images.length}</p>
                    )}

                    {product.sizes?.length > 0 && (
                      <p>Sizes: {product.sizes.join(", ")}</p>
                    )}

                    {product.colors?.length > 0 && (
                      <p>Colours: {product.colors.join(", ")}</p>
                    )}

                    <p>
                      {product.featured || product.isFeatured
                        ? "Featured Product"
                        : "Regular Product"}
                    </p>

                    <p>
                      {isVisible ? "Visible on Store" : "Hidden from Store"}
                    </p>

                    {productTags.length > 0 && (
                      <div className="admin-product-tags">
                        {productTags.map((tag) => (
                          <span key={tag}>{tag}</span>
                        ))}
                      </div>
                    )}

                    <div className="admin-product-actions">
                      <button type="button" onClick={() => handleEdit(product)}>
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleVisibility(product)}
                      >
                        {isVisible ? "Hide" : "Show"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(product._id || product.id)}
                      >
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

export default AdminProducts;

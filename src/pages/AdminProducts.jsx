import { useState, useEffect } from "react";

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

const defaultProducts = [
  {
    id: 1,
    name: "Classic Outfit",
    category: "Clothing",
    price: 3500,
    discountPercent: 0,
    image: "/images/outfit.jpg",
    description: "A timeless outfit designed for effortless everyday elegance.",
    tags: ["NEW"],
    stock: 10,
    sizes: ["S", "M", "L", "XL"],
    colors: [],
  },
  {
    id: 2,
    name: "Elegant Handbag",
    category: "Bags",
    price: 2800,
    discountPercent: 0,
    image: "/images/bag.jpg",
    description: "An elegant handbag that adds a refined touch to your look.",
    tags: ["TRENDING"],
    stock: 10,
    sizes: [],
    colors: [],
  },
  {
    id: 3,
    name: "Modern Shoes",
    category: "Shoes",
    price: 4200,
    discountPercent: 0,
    image: "/images/shoes.jpg",
    description: "Comfortable and stylish shoes for every occasion.",
    tags: [],
    stock: 10,
    sizes: ["36", "37", "38", "39", "40", "41"],
    colors: [],
  },
  {
    id: 4,
    name: "Luxury Watch",
    category: "Accessories",
    price: 3000,
    discountPercent: 0,
    image: "/images/watch.jpg",
    description: "A sophisticated watch made to complete your style.",
    tags: ["BEST SELLER"],
    stock: 10,
    sizes: [],
    colors: [],
  },
];

const initialForm = {
  name: "",
  category: "Clothing",
  price: "",
  discountPercent: "0",
  image: "",
  imagesText: "",
  description: "",
  tags: [],
  stock: "10",
  sizesText: "",
  colorsText: "",
  featured: false,
  showOnStore: true,
};

const getFormImages = (form) => {
  const additionalImages = form.imagesText
    .split(/\n|,/)
    .map((image) => image.trim())
    .filter(Boolean);

  return [...new Set([form.image.trim(), ...additionalImages].filter(Boolean))];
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

  // CLOUDINARY STATES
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

  // LOAD PRODUCTS AND MIGRATE OLD DATA
  useEffect(() => {
    let unsubscribe;
    let active = true;

    const loadProducts = async () => {
      try {
        const productsRef = collection(db, "products");
        const migrationRef = doc(db, "appMetadata", "productsMigration");

        const [productsSnapshot, migrationSnapshot] = await Promise.all([
          getDocs(productsRef),
          getDoc(migrationRef),
        ]);

        if (!migrationSnapshot.exists()) {
          if (productsSnapshot.empty) {
            let oldProducts = [];

            try {
              oldProducts = JSON.parse(
                localStorage.getItem("elan-products") || "[]",
              );
            } catch {
              oldProducts = [];
            }

            const productsToImport =
              Array.isArray(oldProducts) && oldProducts.length > 0
                ? oldProducts
                : defaultProducts;

            const batch = writeBatch(db);

            productsToImport.forEach((product, index) => {
              const productId = Number(product.id) || Date.now() + index;

              const oldTags = Array.isArray(product.tags)
                ? product.tags
                : product.tag
                  ? [product.tag]
                  : [];

              batch.set(doc(db, "products", String(productId)), {
                ...product,
                id: productId,
                price: Number(product.price || 0),
                discountPercent: Number(product.discountPercent || 0),
                tags: oldTags,
                stock: Number(product.stock ?? 10),
                sizes: Array.isArray(product.sizes) ? product.sizes : [],
                colors: Array.isArray(product.colors) ? product.colors : [],
                featured:
                  product.featured === true || product.isFeatured === true,
                showOnStore:
                  product.showOnStore !== false && product.isHidden !== true,
                images:
                  Array.isArray(product.images) && product.images.length > 0
                    ? product.images
                    : product.image
                      ? [product.image]
                      : [],
              });
            });

            batch.set(migrationRef, {
              completed: true,
              source:
                oldProducts.length > 0 ? "localStorage" : "defaultProducts",
              completedAt: serverTimestamp(),
            });

            await batch.commit();
          } else {
            await setDoc(migrationRef, {
              completed: true,
              source: "existingFirestoreProducts",
              completedAt: serverTimestamp(),
            });
          }
        }

        if (!active) return;

        unsubscribe = onSnapshot(
          productsRef,
          (snapshot) => {
            const loadedProducts = snapshot.docs.map((item) => {
              const data = item.data();
              const fallbackId = Number(item.id);

              return {
                ...data,
                id:
                  data.id ?? (Number.isNaN(fallbackId) ? item.id : fallbackId),
                discountPercent: Number(data.discountPercent || 0),
                stock: Number(data.stock ?? 10),
                sizes: Array.isArray(data.sizes) ? data.sizes : [],
                colors: Array.isArray(data.colors) ? data.colors : [],
                featured: data.featured === true || data.isFeatured === true,
                showOnStore:
                  data.showOnStore !== false && data.isHidden !== true,
                images:
                  Array.isArray(data.images) && data.images.length > 0
                    ? data.images
                    : data.image
                      ? [data.image]
                      : [],
              };
            });

            setProducts(loadedProducts);
            setLoading(false);
            setError("");
          },
          (firebaseError) => {
            console.log("Products Listener Error:", firebaseError);
            setError("Unable to load products from Firebase.");
            setLoading(false);
          },
        );
      } catch (firebaseError) {
        console.log("Load Products Error:", firebaseError);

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

    loadProducts();

    return () => {
      active = false;
      if (unsubscribe) unsubscribe();
    };
  }, []);

  // LOAD CATEGORIES
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "categories"),
      (snapshot) => {
        const loadedCategories = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        setCategories(loadedCategories);
      },
      (firebaseError) => {
        console.log("Categories Listener Error:", firebaseError);
      },
    );

    return () => unsubscribe();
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

  // CLOUDINARY IMAGE UPLOAD
  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);

    // Allow selecting the same image again later
    e.target.value = "";

    if (files.length === 0) return;

    if (!cloudName || !uploadPreset) {
      setError(
        "Cloudinary configuration missing. Please check your .env file.",
      );
      return;
    }

    const invalidFile = files.find((file) => !file.type.startsWith("image/"));

    if (invalidFile) {
      setError("Please select image files only.");
      return;
    }

    const oversizedFile = files.find((file) => file.size > 5 * 1024 * 1024);

    if (oversizedFile) {
      setError("Each image must be smaller than 5 MB.");
      return;
    }

    const totalBytes = files.reduce((total, file) => total + file.size, 0);

    let completedBytes = 0;
    const uploadedUrls = [];

    setUploading(true);
    setUploadProgress(0);
    setError("");

    try {
      const uploadPromises = files.map((file) => {
        return new Promise((resolve, reject) => {
          const xhr = new XMLHttpRequest();

          const uploadUrl = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;

          const data = new FormData();

          data.append("file", file);
          data.append("upload_preset", uploadPreset);
          data.append("folder", "elan_products");

          xhr.open("POST", uploadUrl);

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

            if (xhr.status >= 200 && xhr.status < 300) {
              completedBytes += file.size;
              uploadedUrls.push(response.secure_url);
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

      await Promise.all(uploadPromises);

      setForm((previous) => {
        const existingImages = getFormImages(previous);

        const allImages = [...new Set([...existingImages, ...uploadedUrls])];

        return {
          ...previous,
          image: allImages[0] || "",
          imagesText: allImages.slice(1).join("\n"),
        };
      });

      setUploadProgress(100);
      setError("");
    } catch (uploadError) {
      console.log("Cloudinary Upload Error:", uploadError);
      setError(uploadError.message || "Unable to upload images.");
    } finally {
      setUploading(false);
    }
  };

  // REMOVE SELECTED IMAGE FROM PRODUCT FORM
  const handleRemoveImage = (indexToRemove) => {
    const currentImages = getFormImages(form);

    const remainingImages = currentImages.filter(
      (_, index) => index !== indexToRemove,
    );

    setForm((previous) => ({
      ...previous,
      image: remainingImages[0] || "",
      imagesText: remainingImages.slice(1).join("\n"),
    }));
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

  // ADD OR UPDATE PRODUCT
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (uploading) {
      alert("Please wait until image uploads are complete.");
      return;
    }

    if (
      !form.name.trim() ||
      !form.price ||
      !form.image.trim() ||
      !form.category
    ) {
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

    const allImages = getFormImages(form);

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
      const productId = editId ?? Date.now();

      const productData = {
        id: productId,
        name: form.name.trim(),
        category: form.category,
        price,
        discountPercent: discountValue,
        image: allImages[0],
        images: allImages,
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

      const productRef = doc(db, "products", String(productId));

      if (editId !== null) {
        await updateDoc(productRef, productData);
        alert("Product updated successfully!");
      } else {
        await setDoc(productRef, {
          ...productData,
          createdAt: serverTimestamp(),
        });

        alert("Product added successfully!");
      }

      resetForm();
    } catch (firebaseError) {
      console.log("Save Product Error:", firebaseError);

      setError(
        firebaseError.code === "permission-denied"
          ? "You do not have permission to save products."
          : "Unable to save product. Please try again.",
      );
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
      image: productImages[0] || product.image || "",
      imagesText: productImages.slice(1).join("\n"),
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
    setEditId(product.id);
    setUploadProgress(0);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // DELETE PRODUCT
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?",
    );

    if (!confirmDelete) return;

    try {
      await deleteDoc(doc(db, "products", String(id)));

      if (editId === id) resetForm();

      alert("Product deleted successfully!");
    } catch (firebaseError) {
      console.log("Delete Product Error:", firebaseError);
      setError("Unable to delete product. Please try again.");
    }
  };

  // HIDE OR SHOW PRODUCT
  const handleToggleVisibility = async (product) => {
    const currentlyVisible =
      product.showOnStore !== false && product.isHidden !== true;

    try {
      await updateDoc(doc(db, "products", String(product.id)), {
        showOnStore: !currentlyVisible,
        isHidden: currentlyVisible,
      });

      alert(
        currentlyVisible
          ? "Product hidden from store."
          : "Product is now visible on store.",
      );
    } catch (firebaseError) {
      console.log("Product Visibility Error:", firebaseError);
      setError("Unable to change product visibility.");
    }
  };

  const selectedImages = getFormImages(form);

  return (
    <main className="admin-products-page">
      <div className="admin-heading">
        <h2>Product Management</h2>
      </div>

      {error && <p className="admin-login-error">{error}</p>}

      {/* PRODUCT FORM */}
      <section className="admin-form-section">
        <h3>{editId !== null ? "Edit Product" : "Add New Product"}</h3>

        <form onSubmit={handleSubmit} className="admin-product-form">
          <input
            type="text"
            placeholder="Product Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />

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

          <input
            type="number"
            placeholder="Product Price"
            min="1"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            required
          />

          {/* DISCOUNT */}
          <div className="admin-discount-field">
            <label htmlFor="discountPercent">Discount Percentage (%)</label>

            <input
              id="discountPercent"
              type="number"
              placeholder="Enter discount"
              min="0"
              max="100"
              step="1"
              value={form.discountPercent}
              onChange={(e) =>
                setForm({
                  ...form,
                  discountPercent: e.target.value,
                })
              }
            />

            {originalPrice > 0 &&
              Number.isFinite(discount) &&
              discount >= 0 &&
              discount <= 100 && (
                <p className="admin-discount-preview">
                  {discount > 0
                    ? `Discounted Price: Rs. ${Math.round(
                        previewPrice,
                      ).toLocaleString("en-PK")} (${discount}% OFF)`
                    : "No discount applied."}
                </p>
              )}
          </div>

          {/* CLOUDINARY IMAGE UPLOAD */}
          <div className="admin-product-image-field">
            <label>Product Images</label>

            <p>
              Select one or multiple images from your computer. Images will
              upload to Cloudinary.
            </p>

            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              disabled={uploading}
            />

            {uploading && (
              <div style={{ marginTop: "12px" }}>
                <p>Uploading images: {uploadProgress}%</p>

                <div
                  style={{
                    width: "100%",
                    height: "10px",
                    background: "#e5e5e5",
                    borderRadius: "20px",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${uploadProgress}%`,
                      height: "100%",
                      background: "#3d5a4c",
                      transition: "width 0.2s ease",
                    }}
                  />
                </div>
              </div>
            )}

            {selectedImages.length > 0 && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
                  gap: "12px",
                  marginTop: "15px",
                }}
              >
                {selectedImages.map((image, index) => (
                  <div
                    key={`${image}-${index}`}
                    style={{
                      border: "1px solid #ddd",
                      borderRadius: "8px",
                      padding: "8px",
                      minWidth: 0,
                    }}
                  >
                    <img
                      src={image}
                      alt={`Product preview ${index + 1}`}
                      style={{
                        width: "100%",
                        height: "110px",
                        objectFit: "cover",
                        borderRadius: "6px",
                      }}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />

                    <p style={{ fontSize: "12px", margin: "6px 0" }}>
                      {index === 0 ? "Main Image" : `Image ${index + 1}`}
                    </p>

                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      disabled={uploading}
                      style={{
                        width: "100%",
                        padding: "6px",
                        cursor: "pointer",
                      }}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            <p style={{ fontSize: "13px", marginTop: "10px" }}>
              You can also enter image URLs manually below if needed.
            </p>

            <input
              type="text"
              placeholder="Main image URL"
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
            />

            <textarea
              rows="3"
              placeholder="Additional image URLs (one per line)"
              value={form.imagesText}
              onChange={(e) => setForm({ ...form, imagesText: e.target.value })}
            />

            <small>
              Maximum file size: 5 MB per image. Supported formats depend on
              your Cloudinary upload preset.
            </small>
          </div>

          {/* STOCK */}
          <div className="admin-stock-field">
            <label htmlFor="productStock">Available Stock</label>

            <input
              id="productStock"
              type="number"
              min="0"
              step="1"
              placeholder="Available quantity"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              required
            />
          </div>

          {/* SIZES */}
          <div className="admin-stock-field">
            <label htmlFor="productSizes">Available Sizes</label>

            <input
              id="productSizes"
              type="text"
              placeholder="Example: S, M, L, XL"
              value={form.sizesText}
              onChange={(e) => setForm({ ...form, sizesText: e.target.value })}
            />
          </div>

          {/* COLOURS */}
          <div className="admin-stock-field">
            <label htmlFor="productColors">Available Colours</label>

            <input
              id="productColors"
              type="text"
              placeholder="Example: Black, White, Beige"
              value={form.colorsText}
              onChange={(e) => setForm({ ...form, colorsText: e.target.value })}
            />
          </div>

          {/* DESCRIPTION */}
          <textarea
            placeholder="Product Description"
            rows="4"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          {/* TAGS */}
          <div className="admin-tags-field">
            <label>Product Tags</label>

            <p>Add labels such as NEW, TRENDING, BEST SELLER or SALE.</p>

            <div className="admin-tag-input-row">
              <input
                type="text"
                placeholder="Enter a tag"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
              />

              <button
                type="button"
                onClick={handleAddTag}
                disabled={!tagInput.trim()}
              >
                Add Tag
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
                      title={`Remove ${tag}`}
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

          {/* FEATURED */}
          <label className="admin-product-option">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) =>
                setForm({
                  ...form,
                  featured: e.target.checked,
                })
              }
            />

            <span>Show in Featured Products</span>
          </label>

          {/* VISIBILITY */}
          <label className="admin-product-option">
            <input
              type="checkbox"
              checked={form.showOnStore}
              onChange={(e) =>
                setForm({
                  ...form,
                  showOnStore: e.target.checked,
                })
              }
            />

            <span>Visible on Customer Website</span>
          </label>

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
                <div className="admin-product-card" key={product.id}>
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
                      <button onClick={() => handleEdit(product)}>Edit</button>

                      <button
                        type="button"
                        onClick={() => handleToggleVisibility(product)}
                      >
                        {isVisible ? "Hide" : "Show"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(product.id)}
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

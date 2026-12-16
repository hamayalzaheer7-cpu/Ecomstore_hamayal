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

// Default products
const defaultProducts = [
  {
    id: 1,
    name: "Classic Outfit",
    category: "Clothing",
    price: 3500,
    image: "/images/outfit.jpg",
    description: "A timeless outfit designed for effortless everyday elegance.",
  },
  {
    id: 2,
    name: "Elegant Handbag",
    category: "Bags",
    price: 2800,
    image: "/images/bag.jpg",
    description: "An elegant handbag that adds a refined touch to your look.",
  },
  {
    id: 3,
    name: "Modern Shoes",
    category: "Shoes",
    price: 4200,
    image: "/images/shoes.jpg",
    description: "Comfortable and stylish shoes for every occasion.",
  },
  {
    id: 4,
    name: "Luxury Watch",
    category: "Accessories",
    price: 3000,
    image: "/images/watch.jpg",
    description: "A sophisticated watch made to complete your style.",
  },
];

function AdminProducts() {
  const [products, setProducts] = useState([]);

  const [form, setForm] = useState({
    name: "",
    category: "Clothing",
    price: "",
    image: "",
    description: "",
  });

  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load products from Firebase
  useEffect(() => {
    let unsubscribe;
    let active = true;

    const loadProducts = async () => {
      try {
        const productsRef = collection(db, "products");

        // Check whether products were already migrated
        const migrationRef = doc(db, "appMetadata", "productsMigration");

        const [productsSnapshot, migrationSnapshot] = await Promise.all([
          getDocs(productsRef),
          getDoc(migrationRef),
        ]);

        // One-time migration from old LocalStorage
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

              batch.set(doc(db, "products", String(productId)), {
                ...product,
                id: productId,
                price: Number(product.price),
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
            // Products already exist in Firestore
            await setDoc(migrationRef, {
              completed: true,
              source: "existingFirestoreProducts",
              completedAt: serverTimestamp(),
            });
          }
        }

        if (!active) return;

        // Listen for real-time product updates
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
              };
            });

            setProducts(loadedProducts);
            setLoading(false);
            setError("");
          },
          (error) => {
            console.log("Products Listener Error:", error);

            setError("Unable to load products from Firebase.");
            setLoading(false);
          },
        );
      } catch (error) {
        console.log("Load Products Error:", error);

        if (active) {
          setError(
            error.code === "permission-denied"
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

      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  // Add or update product in Firebase
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.price || !form.image.trim()) {
      alert("Please fill in all required fields.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const productId = editId ?? Date.now();

      const productData = {
        id: productId,
        name: form.name.trim(),
        category: form.category,
        price: Number(form.price),
        image: form.image.trim(),
        description: form.description.trim(),
      };

      const productRef = doc(db, "products", String(productId));

      if (editId !== null) {
        // Update existing product
        await updateDoc(productRef, productData);

        alert("Product updated successfully!");
      } else {
        // Add new product
        await setDoc(productRef, {
          ...productData,
          createdAt: serverTimestamp(),
        });

        alert("Product added successfully!");
      }

      resetForm();
    } catch (error) {
      console.log("Save Product Error:", error);

      setError(
        error.code === "permission-denied"
          ? "You do not have permission to save products."
          : "Unable to save product. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Edit product
  const handleEdit = (product) => {
    setForm({
      name: product.name,
      category: product.category,
      price: product.price,
      image: product.image,
      description: product.description || "",
    });

    setEditId(product.id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete product from Firebase
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?",
    );

    if (!confirmDelete) return;

    try {
      await deleteDoc(doc(db, "products", String(id)));

      if (editId === id) {
        resetForm();
      }

      alert("Product deleted successfully!");
    } catch (error) {
      console.log("Delete Product Error:", error);

      setError("Unable to delete product. Please try again.");
    }
  };

  // Reset form
  const resetForm = () => {
    setForm({
      name: "",
      category: "Clothing",
      price: "",
      image: "",
      description: "",
    });

    setEditId(null);
  };

  return (
    <main className="admin-products-page">
      <div className="admin-heading">
        <p>ÉLAN STUDIO ADMIN</p>
        <h2>Product Management</h2>
        <span>Manage your store products</span>
      </div>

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
          >
            <option value="Clothing">Clothing</option>
            <option value="Bags">Bags</option>
            <option value="Shoes">Shoes</option>
            <option value="Accessories">Accessories</option>
          </select>

          <input
            type="number"
            placeholder="Product Price"
            min="1"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            required
          />

          <input
            type="text"
            placeholder="Image path (e.g. /images/outfit.jpg)"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            required
          />

          <textarea
            placeholder="Product Description"
            rows="4"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          <div className="admin-form-buttons">
            <button type="submit" className="admin-save-btn" disabled={saving}>
              {saving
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

      <section className="admin-products-list">
        <div className="admin-list-heading">
          <h3>All Products</h3>
          <span>{products.length} Products</span>
        </div>

        {error && <p className="admin-login-error">{error}</p>}

        {loading ? (
          <p>Loading products...</p>
        ) : products.length === 0 ? (
          <p>No products available.</p>
        ) : (
          <div className="admin-product-grid">
            {products.map((product) => (
              <div className="admin-product-card" key={product.id}>
                <img src={product.image} alt={product.name} />

                <div className="admin-product-info">
                  <p>{product.category}</p>
                  <h4>{product.name}</h4>

                  <strong>
                    Rs. {Number(product.price).toLocaleString("en-PK")}
                  </strong>

                  <div className="admin-product-actions">
                    <button onClick={() => handleEdit(product)}>Edit</button>

                    <button onClick={() => handleDelete(product.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminProducts;

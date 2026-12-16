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
    image: "/images/clothing3.jpg",
  },
  {
    id: "bags",
    name: "Bags",
    image: "/images/handbag.jpg",
  },
  {
    id: "shoes",
    name: "Shoes",
    image: "/images/shoe2.jpg",
  },
  {
    id: "accessories",
    name: "Accessories",
    image: "/images/jewllery.jpg",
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
  const [error, setError] = useState("");

  // Initialize default categories if collection is empty
  useEffect(() => {
    let active = true;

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

        if (active) {
          setError("Unable to initialize categories.");
        }
      }
    };

    initializeCategories();

    return () => {
      active = false;
    };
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

  // Add or update category
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      alert("Please enter a category name.");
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

        // Update category and product documents in batches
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
  };

  return (
    <main className="admin-categories-page">
      <div className="admin-heading">
        <p>ÉLAN STUDIO ADMIN</p>
        <h2>Category Management</h2>
        <span>Add, edit and manage your store categories</span>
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

          <input
            type="text"
            placeholder="Category Image Path (e.g. /images/bag.jpg)"
            value={image}
            onChange={(e) => setImage(e.target.value)}
          />

          <div className="admin-form-buttons">
            <button type="submit" className="admin-save-btn" disabled={saving}>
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

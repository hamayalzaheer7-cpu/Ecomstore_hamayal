import { useState } from "react";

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
  const [products, setProducts] = useState(() => {
    const savedProducts = localStorage.getItem("elan-products");

    return savedProducts ? JSON.parse(savedProducts) : defaultProducts;
  });

  const [form, setForm] = useState({
    name: "",
    category: "Clothing",
    price: "",
    image: "",
    description: "",
  });

  const [editId, setEditId] = useState(null);

  const saveProducts = (updatedProducts) => {
    setProducts(updatedProducts);
    localStorage.setItem("elan-products", JSON.stringify(updatedProducts));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.price || !form.image.trim()) {
      alert("Please fill in all required fields.");
      return;
    }

    const productData = {
      ...form,
      id: editId || Date.now(),
      price: Number(form.price),
    };

    let updatedProducts;

    if (editId) {
      updatedProducts = products.map((product) =>
        product.id === editId ? productData : product,
      );
    } else {
      updatedProducts = [...products, productData];
    }

    saveProducts(updatedProducts);
    resetForm();

    alert(editId ? "Product updated!" : "Product added!");
  };

  const handleEdit = (product) => {
    setForm({
      name: product.name,
      category: product.category,
      price: product.price,
      image: product.image,
      description: product.description || "",
    });

    setEditId(product.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?",
    );

    if (!confirmDelete) return;

    const updatedProducts = products.filter((product) => product.id !== id);

    saveProducts(updatedProducts);
  };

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
        <h3>{editId ? "Edit Product" : "Add New Product"}</h3>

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
            <button type="submit" className="admin-save-btn">
              {editId ? "Update Product" : "Add Product"}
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

      <section className="admin-products-list">
        <div className="admin-list-heading">
          <h3>All Products</h3>
          <span>{products.length} Products</span>
        </div>

        {products.length === 0 ? (
          <p>No products available.</p>
        ) : (
          <div className="admin-product-grid">
            {products.map((product) => (
              <div className="admin-product-card" key={product.id}>
                <img src={product.image} alt={product.name} />

                <div className="admin-product-info">
                  <p>{product.category}</p>
                  <h4>{product.name}</h4>
                  <strong>Rs. {product.price.toLocaleString("en-PK")}</strong>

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

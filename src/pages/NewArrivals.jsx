import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useCart } from "../Components/CartContext";

const defaultProducts = [
  // CLOTHING
  {
    id: 1,
    name: "Classic Outfit",
    category: "Clothing",
    price: 3500,
    image: "/images/clothing1.jpg",
    rating: 4.8,
    tag: "NEW",
    description: "A timeless outfit designed for effortless everyday elegance.",
  },
  {
    id: 2,
    name: "Elegant Summer Dress",
    category: "Clothing",
    price: 4200,
    image: "/images/clothing2.jpg",
    rating: 4.7,
    tag: "TRENDING",
    description: "A beautiful summer dress for a fresh and elegant look.",
  },
  {
    id: 3,
    name: "Casual Co-Ord Set",
    category: "Clothing",
    price: 4800,
    image: "/images/clothing3.jpg",
    rating: 4.9,
    tag: "NEW",
    description: "A comfortable co-ord set for everyday styling.",
  },
  {
    id: 4,
    name: "Premium Abaya",
    category: "Clothing",
    price: 5500,
    image: "/images/clothing1.jpg",
    rating: 4.8,
    tag: "",
    description: "A graceful abaya with a timeless design.",
  },

  // BAGS
  {
    id: 5,
    name: "Elegant Handbag",
    category: "Bags",
    price: 2800,
    image: "/images/bag.jpg",
    rating: 4.5,
    tag: "NEW",
    description: "An elegant handbag that adds a refined touch to your look.",
  },
  {
    id: 6,
    name: "Classic Shoulder Bag",
    category: "Bags",
    price: 3200,
    image: "/images/bag2.jpg",
    rating: 4.7,
    tag: "",
    description: "A stylish shoulder bag for everyday use.",
  },
  {
    id: 7,
    name: "Mini Crossbody Bag",
    category: "Bags",
    price: 2500,
    image: "/images/bag3.jpg",
    rating: 4.6,
    tag: "TRENDING",
    description: "A compact crossbody bag for effortless styling.",
  },
  {
    id: 8,
    name: "Luxury Tote Bag",
    category: "Bags",
    price: 3900,
    image: "/images/bag4.jpg",
    rating: 4.9,
    tag: "",
    description: "A spacious tote bag with a premium finish.",
  },

  // SHOES
  {
    id: 9,
    name: "Modern Shoes",
    category: "Shoes",
    price: 4200,
    image: "/images/shoes.jpg",
    rating: 4.9,
    tag: "TRENDING",
    description: "Comfortable and stylish shoes for every occasion.",
  },
  {
    id: 10,
    name: "Classic Sneakers",
    category: "Shoes",
    price: 3800,
    image: "/images/shoe2.jpg",
    rating: 4.8,
    tag: "NEW",
    description: "Classic sneakers for a comfortable everyday look.",
  },
  {
    id: 11,
    name: "Elegant Heels",
    category: "Shoes",
    price: 4500,
    image: "/images/shoe3.jpg",
    rating: 4.7,
    tag: "",
    description: "Elegant heels for special occasions.",
  },
  {
    id: 12,
    name: "Everyday Flats",
    category: "Shoes",
    price: 2900,
    image: "/images/shoe4.jpg",
    rating: 4.6,
    tag: "",
    description: "Lightweight flats for everyday comfort.",
  },

  // ACCESSORIES
  {
    id: 13,
    name: "Luxury Watch",
    category: "Accessories",
    price: 3000,
    image: "/images/watch.jpg",
    rating: 4.6,
    tag: "",
    description: "A sophisticated watch made to complete your style.",
  },
  {
    id: 14,
    name: "Elegant Necklace",
    category: "Accessories",
    price: 1800,
    image: "/images/necklace.jpg",
    rating: 4.8,
    tag: "NEW",
    description: "A delicate necklace for an elegant finishing touch.",
  },
  {
    id: 15,
    name: "Classic Sunglasses",
    category: "Accessories",
    price: 2200,
    image: "/images/sunglasses.jpg",
    rating: 4.7,
    tag: "TRENDING",
    description: "Stylish sunglasses for a modern look.",
  },
  {
    id: 16,
    name: "Minimal Bracelet",
    category: "Accessories",
    price: 1500,
    image: "/images/bracelet.jpg",
    rating: 4.5,
    tag: "",
    description: "A minimal bracelet for everyday elegance.",
  },
];

function NewArrivals() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const { wishlist, addToCart, toggleWishlist } = useCart();

  const [products] = useState(() => {
    const savedProducts = JSON.parse(
      localStorage.getItem("elan-products") || "[]",
    );

    const initialized = localStorage.getItem("elan-products-initialized");

    if (initialized) {
      return savedProducts;
    }

    const mergedProducts = [...defaultProducts];

    savedProducts.forEach((saved) => {
      const index = mergedProducts.findIndex(
        (product) => String(product.id) === String(saved.id),
      );

      if (index !== -1) {
        mergedProducts[index] = {
          ...mergedProducts[index],
          ...saved,
        };
      } else {
        mergedProducts.push(saved);
      }
    });

    localStorage.setItem("elan-products", JSON.stringify(mergedProducts));

    localStorage.setItem("elan-products-initialized", "true");

    return mergedProducts;
  });

  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get("category") || "All",
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("default");
  const [selectedProduct, setSelectedProduct] = useState(null);

  const reviews = JSON.parse(localStorage.getItem("elan-reviews") || "[]");

  const getProductRating = (product) => {
    const productReviews = reviews.filter(
      (review) => String(review.productId) === String(product.id),
    );

    if (productReviews.length === 0) {
      return {
        average: product.rating || 5.0,
        count: 0,
      };
    }

    const total = productReviews.reduce(
      (sum, review) => sum + Number(review.rating),
      0,
    );

    return {
      average: (total / productReviews.length).toFixed(1),
      count: productReviews.length,
    };
  };

  const filteredProducts = products
    .filter((product) => {
      const matchesCategory =
        selectedCategory === "All" || product.category === selectedCategory;

      const matchesSearch =
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase());

      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortOrder === "low-high") return a.price - b.price;
      if (sortOrder === "high-low") return b.price - a.price;
      return 0;
    });

  return (
    <main>
      <section className="products-section" id="new-arrivals">
        <div className="section-heading">
          <p>OUR LATEST COLLECTION</p>
          <h2>New Arrivals</h2>
        </div>

        <div className="product-toolbar" id="product-search">
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="default">Sort By</option>
            <option value="low-high">Price: Low to High</option>
            <option value="high-low">Price: High to Low</option>
          </select>
        </div>

        <div className="filter-buttons">
          {["All", "Clothing", "Bags", "Shoes", "Accessories"].map(
            (category) => (
              <button
                key={category}
                className={selectedCategory === category ? "active" : ""}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ),
          )}
        </div>

        <div className="product-grid">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product) => {
              const isWishlisted = wishlist.some(
                (item) => String(item.id) === String(product.id),
              );

              const productRating = getProductRating(product);

              return (
                <div className="product-card" key={product.id}>
                  <div className="product-image">
                    <img
                      src={product.image}
                      alt={product.name}
                      onClick={() => navigate(`/product/${product.id}`)}
                    />

                    {product.tag && (
                      <span className="product-tag">{product.tag}</span>
                    )}

                    <button
                      className={`wishlist-btn ${isWishlisted ? "liked" : ""}`}
                      onClick={() => toggleWishlist(product)}
                    >
                      {isWishlisted ? "♥" : "♡"}
                    </button>

                    <button
                      className="quick-view-btn"
                      onClick={() => setSelectedProduct(product)}
                    >
                      Quick View
                    </button>
                  </div>

                  <div className="product-info">
                    <p>{product.category}</p>
                    <h3>{product.name}</h3>

                    <div className="customer-rating">
                      <span>★ {productRating.average}</span>
                      <small>
                        ({productRating.count}{" "}
                        {productRating.count === 1 ? "Review" : "Reviews"})
                      </small>
                    </div>

                    <h4>Rs. {Number(product.price).toLocaleString("en-PK")}</h4>

                    <button
                      className="add-cart-btn"
                      onClick={() => addToCart(product)}
                    >
                      Add to Cart
                    </button>

                    <button
                      className="details-btn"
                      onClick={() => navigate(`/product/${product.id}`)}
                    >
                      View Details
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <p className="no-products">No products found.</p>
          )}
        </div>
      </section>

      {selectedProduct && (
        <div
          className="quick-view-overlay"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="quick-view-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close-modal"
              onClick={() => setSelectedProduct(null)}
            >
              ×
            </button>

            <img src={selectedProduct.image} alt={selectedProduct.name} />

            <div className="quick-view-info">
              <p>{selectedProduct.category}</p>
              <h2>{selectedProduct.name}</h2>

              <span>★ {getProductRating(selectedProduct).average}</span>

              <p>{getProductRating(selectedProduct).count} Customer Reviews</p>

              <h3>
                Rs. {Number(selectedProduct.price).toLocaleString("en-PK")}
              </h3>

              <p>{selectedProduct.description}</p>

              <button
                className="add-cart-btn"
                onClick={() => {
                  addToCart(selectedProduct);
                  setSelectedProduct(null);
                }}
              >
                Add to Cart
              </button>

              <button
                className="details-btn"
                onClick={() => {
                  navigate(`/product/${selectedProduct.id}`);
                  setSelectedProduct(null);
                }}
              >
                View Full Details
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default NewArrivals;

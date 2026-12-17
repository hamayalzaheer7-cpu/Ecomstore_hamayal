import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Save, ArrowLeft, Plus, Trash2 } from "lucide-react";

import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "../Config/firebase";

const defaultContent = {
  heroHeading: "Discover Your Personal Style",
  heroSubtitle: "THE NEW FASHION EXPERIENCE",
  heroDescription: "Elegance is an attitude. Make every moment yours.",
  heroButton: "Explore Now",

  bannerLabel: "STYLE THAT SPEAKS",
  bannerHeading: "Fashion Made For You",
  bannerDescription: "Explore thoughtfully selected pieces.",
  bannerImage: "/images/center.jpg",

  announcement: "USE OUR COUPONS & ENJOY EXCLUSIVE DISCOUNTS",

  clothingImage: "/images/clothing.jpg",
  bagsImage: "/images/bags.jpg",
  shoesImage: "/images/shoes.jpg",
  accessoriesImage: "/images/jewllery.jpg",

  featuresHeading: "Why Choose ELAN",
  features: [
    {
      icon: "🚚",
      title: "Free Shipping",
      text: "Free delivery on orders above Rs. 5,000.",
    },
    {
      icon: "↩️",
      title: "Easy Returns",
      text: "Return within 7 days.",
    },
    {
      icon: "✨",
      title: "Premium Quality",
      text: "Carefully selected fabrics.",
    },
    {
      icon: "🔒",
      title: "Secure Payment",
      text: "Safe and secure payment options.",
    },
  ],

  trendingLabel: "TRENDING NOW",
  trendingHeading: "Customer Favorites",
  trendingDescription: "Discover our most loved styles.",
  trendingButton: "View All Products",

  trendingItems: [
    {
      name: "Classic Kurta",
      price: "4500",
      image: "/images/trending1.jpg",
    },
    {
      name: "Summer Dress",
      price: "6200",
      image: "/images/trending2.jpg",
    },
    {
      name: "Casual Co-ord Set",
      price: "5800",
      image: "/images/trending3.jpg",
    },
    {
      name: "Elegant Abaya",
      price: "7500",
      image: "/images/trending4.jpg",
    },
  ],

  promoLabel: "EXCLUSIVE COUPONS",
  promoHeading: "Use Our Coupons & Save More",
  promoDescription: "Enjoy exclusive discounts on your favourite styles.",
  promoButton: "Explore Collection",
  promoImage: "/images/promo.jpg",

  testimonialsHeading: "What Our Customers Say",

  newsletterHeading: "Join the ELAN Family",
  newsletterDescription: "Get early access to new arrivals and offers.",
  newsletterButton: "Subscribe",

  // Homepage product section visibility
  showFeaturedSection: true,
  showSaleSection: true,
  showTagSections: true,
  showAllProductsSection: true,
};

function AdminHomepageEditor() {
  const [content, setContent] = useState(defaultContent);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load homepage settings from Firebase
  useEffect(() => {
    const homepageRef = doc(db, "settings", "homepageSettings");

    const unsubscribe = onSnapshot(
      homepageRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const saved = snapshot.data();

          setContent({
            ...defaultContent,
            ...saved,
            features: saved.features || defaultContent.features,
            trendingItems: saved.trendingItems || defaultContent.trendingItems,
          });
        } else {
          // Existing LocalStorage data migration fallback
          const saved = JSON.parse(
            localStorage.getItem("elan-homepage") || "{}",
          );

          setContent({
            ...defaultContent,
            ...saved,
            features: saved.features || defaultContent.features,
            trendingItems: saved.trendingItems || defaultContent.trendingItems,
          });
        }

        setLoading(false);
      },
      (error) => {
        console.error("Homepage settings error:", error);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  // Update normal input fields
  const handleChange = (e) => {
    const { name, value } = e.target;

    setContent((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Update section visibility
  const handleToggle = (name) => {
    setContent((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  // Update features and trending items
  const updateItem = (section, index, field, value) => {
    setContent((prev) => ({
      ...prev,
      [section]: prev[section].map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    }));
  };

  // Add new item
  const addItem = (section, newItem) => {
    setContent((prev) => ({
      ...prev,
      [section]: [...prev[section], newItem],
    }));
  };

  // Remove item
  const removeItem = (section, index) => {
    setContent((prev) => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== index),
    }));
  };

  // Save homepage settings to Firebase
  const handleSave = async (e) => {
    e.preventDefault();

    setSaving(true);

    try {
      await setDoc(doc(db, "settings", "homepageSettings"), content, {
        merge: true,
      });

      // Keep LocalStorage backup for existing components
      localStorage.setItem("elan-homepage", JSON.stringify(content));

      window.dispatchEvent(new Event("announcement-updated"));
      window.dispatchEvent(new Event("homepage-updated"));

      alert("Homepage updated successfully!");
    } catch (error) {
      console.error("Homepage save error:", error);
      alert("Unable to save homepage settings. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // Reusable input
  const input = (label, name, placeholder = "") => (
    <>
      <label>{label}</label>
      <input
        name={name}
        value={content[name] || ""}
        onChange={handleChange}
        placeholder={placeholder}
      />
    </>
  );

  // Image input with preview
  const imageInput = (label, name) => (
    <>
      {input(label, name, "/images/your-image.jpg")}

      {content[name] && (
        <img
          src={content[name]}
          alt="Preview"
          className="homepage-image-preview"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      )}
    </>
  );

  // Reusable visibility control
  const visibilityControl = (label, name) => (
    <label className="homepage-visibility-control">
      <input
        type="checkbox"
        checked={Boolean(content[name])}
        onChange={() => handleToggle(name)}
      />
      <span>{label}</span>
    </label>
  );

  if (loading) {
    return (
      <div className="admin-products-page">
        <h2>Loading Homepage Settings...</h2>
      </div>
    );
  }

  return (
    <div className="admin-products-page">
      {/* HEADER */}
      <div className="admin-products-header">
        <div>
          <h1>Homepage Editor</h1>
        </div>

        <Link to="/admin" className="admin-back-link">
          <ArrowLeft size={18} /> Dashboard
        </Link>
      </div>

      <form className="homepage-editor-form" onSubmit={handleSave}>
        {/* HERO SECTION */}
        <section className="homepage-editor-section">
          <h2>Hero Section</h2>

          {input("Small Heading", "heroSubtitle")}
          {input("Main Heading", "heroHeading")}

          <label>Description</label>
          <textarea
            name="heroDescription"
            value={content.heroDescription}
            onChange={handleChange}
          />

          {input("Button Text", "heroButton")}
        </section>

        {/* FASHION BANNER */}
        <section className="homepage-editor-section">
          <h2>Fashion Banner / Introduction</h2>

          {input("Small Heading", "bannerLabel")}
          {input("Main Heading", "bannerHeading")}

          <label>Description</label>
          <textarea
            name="bannerDescription"
            value={content.bannerDescription}
            onChange={handleChange}
          />

          {imageInput("Banner Image", "bannerImage")}
        </section>

        {/* CATEGORY IMAGES */}
        <section className="homepage-editor-section">
          <h2>Category Images</h2>

          {imageInput("Clothing Image", "clothingImage")}
          {imageInput("Bags Image", "bagsImage")}
          {imageInput("Shoes Image", "shoesImage")}
          {imageInput("Accessories Image", "accessoriesImage")}
        </section>

        {/* ANNOUNCEMENT */}
        <section className="homepage-editor-section">
          <h2>Scrolling Announcement Bar</h2>

          {input(
            "Announcement Text",
            "announcement",
            "Enter announcement text",
          )}
        </section>

        {/* FEATURES */}
        <section className="homepage-editor-section">
          <h2>Why Choose Section</h2>

          {input("Section Heading", "featuresHeading")}

          {content.features.map((item, index) => (
            <div className="homepage-edit-item" key={index}>
              <h3>Feature {index + 1}</h3>

              <label>Icon / Emoji</label>
              <input
                value={item.icon}
                onChange={(e) =>
                  updateItem("features", index, "icon", e.target.value)
                }
              />

              <label>Title</label>
              <input
                value={item.title}
                onChange={(e) =>
                  updateItem("features", index, "title", e.target.value)
                }
              />

              <label>Description</label>
              <textarea
                value={item.text}
                onChange={(e) =>
                  updateItem("features", index, "text", e.target.value)
                }
              />

              <button
                type="button"
                className="homepage-remove-btn"
                onClick={() => removeItem("features", index)}
              >
                <Trash2 size={16} /> Remove Feature
              </button>
            </div>
          ))}

          <button
            type="button"
            className="homepage-add-btn"
            onClick={() =>
              addItem("features", {
                icon: "✨",
                title: "New Feature",
                text: "Write feature description.",
              })
            }
          >
            <Plus size={16} /> Add Feature
          </button>
        </section>

        {/* CUSTOMER FAVORITES */}
        <section className="homepage-editor-section">
          <h2>Customer Favorites</h2>

          {input("Small Heading", "trendingLabel")}
          {input("Section Heading", "trendingHeading")}

          <label>Description</label>
          <textarea
            name="trendingDescription"
            value={content.trendingDescription}
            onChange={handleChange}
          />

          {input("Button Text", "trendingButton")}

          {content.trendingItems.map((item, index) => (
            <div className="homepage-edit-item" key={index}>
              <h3>Favorite Product {index + 1}</h3>

              <label>Product Name</label>
              <input
                value={item.name}
                onChange={(e) =>
                  updateItem("trendingItems", index, "name", e.target.value)
                }
              />

              <label>Price (PKR)</label>
              <input
                type="number"
                value={item.price}
                onChange={(e) =>
                  updateItem("trendingItems", index, "price", e.target.value)
                }
              />

              <label>Product Image Path</label>
              <input
                value={item.image}
                onChange={(e) =>
                  updateItem("trendingItems", index, "image", e.target.value)
                }
              />

              {item.image && (
                <img
                  src={item.image}
                  alt={item.name}
                  className="homepage-image-preview"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              )}

              <button
                type="button"
                className="homepage-remove-btn"
                onClick={() => removeItem("trendingItems", index)}
              >
                <Trash2 size={16} /> Remove Product
              </button>
            </div>
          ))}

          <button
            type="button"
            className="homepage-add-btn"
            onClick={() =>
              addItem("trendingItems", {
                name: "New Product",
                price: "0",
                image: "/images/product.jpg",
              })
            }
          >
            <Plus size={16} /> Add Favorite Product
          </button>
        </section>

        {/* HOMEPAGE PRODUCT SECTIONS */}
        <section className="homepage-editor-section">
          <h2>Product Sections</h2>

          <p>
            Select which product sections should appear on your homepage.
            Product details and tags are managed in Admin Products.
          </p>

          {visibilityControl("Show Featured Products", "showFeaturedSection")}

          {visibilityControl("Show On Sale Products", "showSaleSection")}

          {visibilityControl("Show Special Tag Sections", "showTagSections")}

          {visibilityControl("Show All Products", "showAllProductsSection")}
        </section>

        {/* COUPON PROMOTION */}
        <section className="homepage-editor-section">
          <h2>Coupon Promotion Banner</h2>

          {input("Small Heading", "promoLabel")}
          {input("Main Heading", "promoHeading")}

          <label>Description</label>
          <textarea
            name="promoDescription"
            value={content.promoDescription}
            onChange={handleChange}
          />

          {input("Button Text", "promoButton")}
          {imageInput("Promotion Background Image", "promoImage")}
        </section>

        {/* REVIEWS */}
        <section className="homepage-editor-section">
          <h2>Customer Reviews Section</h2>

          {input("Section Heading", "testimonialsHeading")}

          <p>
            Individual customer reviews and approval are managed in Admin
            Reviews.
          </p>
        </section>

        {/* NEWSLETTER */}
        <section className="homepage-editor-section">
          <h2>Newsletter Section</h2>

          {input("Heading", "newsletterHeading")}

          <label>Description</label>
          <textarea
            name="newsletterDescription"
            value={content.newsletterDescription}
            onChange={handleChange}
          />

          {input("Button Text", "newsletterButton")}
        </section>

        {/* SAVE */}
        <button type="submit" className="homepage-save-btn" disabled={saving}>
          <Save size={18} />
          {saving ? "Saving..." : "Save Homepage Changes"}
        </button>
      </form>
    </div>
  );
}

export default AdminHomepageEditor;

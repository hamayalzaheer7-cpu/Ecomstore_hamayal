import { useState } from "react";
import { Link } from "react-router-dom";
import { Save, ArrowLeft, Plus, Trash2 } from "lucide-react";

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
};

function AdminHomepageEditor() {
  const [content, setContent] = useState(() => {
    const saved = JSON.parse(localStorage.getItem("elan-homepage") || "{}");

    return {
      ...defaultContent,
      ...saved,
      features: saved.features || defaultContent.features,
      trendingItems: saved.trendingItems || defaultContent.trendingItems,
    };
  });

  // Input fields update karna
  const handleChange = (e) => {
    const { name, value } = e.target;

    setContent((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Features aur trending products update karna
  const updateItem = (section, index, field, value) => {
    setContent((prev) => ({
      ...prev,
      [section]: prev[section].map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    }));
  };

  // New item add karna
  const addItem = (section, newItem) => {
    setContent((prev) => ({
      ...prev,
      [section]: [...prev[section], newItem],
    }));
  };

  // Item remove karna
  const removeItem = (section, index) => {
    setContent((prev) => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== index),
    }));
  };

  // Homepage changes save karna
  const handleSave = (e) => {
    e.preventDefault();

    localStorage.setItem("elan-homepage", JSON.stringify(content));

    // Announcement bar ko immediately update karna
    window.dispatchEvent(new Event("announcement-updated"));

    alert("Homepage updated successfully!");
  };

  // Reusable input field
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

  return (
    <div className="admin-products-page">
      {/* HEADER */}
      <div className="admin-products-header">
        <div>
          <p>STORE CUSTOMIZATION</p>
          <h1>Homepage Editor</h1>
          <span>Manage all homepage sections, text and images.</span>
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
          <h2>Fashion Banner</h2>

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
          <h2>Coupon Announcement Bar</h2>

          {input(
            "Announcement Text",
            "announcement",
            "Enter announcement text",
          )}
        </section>

        {/* WHY CHOOSE ELAN */}
        <section className="homepage-editor-section">
          <h2>Why Choose ELAN</h2>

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
                placeholder="/images/trending1.jpg"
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

        {/* CUSTOMER REVIEWS */}
        <section className="homepage-editor-section">
          <h2>Customer Reviews Section</h2>

          {input("Section Heading", "testimonialsHeading")}

          <p>Individual customer reviews are managed in Admin Reviews.</p>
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

        {/* SAVE BUTTON */}
        <button type="submit" className="homepage-save-btn">
          <Save size={18} /> Save Homepage Changes
        </button>
      </form>
    </div>
  );
}

export default AdminHomepageEditor;

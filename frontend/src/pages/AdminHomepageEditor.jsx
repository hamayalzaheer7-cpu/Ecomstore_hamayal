import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Save, ArrowLeft, Plus, Trash2, Upload, X } from "lucide-react";

const API_URL = "http://localhost:5000/api";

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
    { icon: "↩️", title: "Easy Returns", text: "Return within 7 days." },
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
    { name: "Classic Kurta", price: "4500", image: "/images/trending1.jpg" },
    { name: "Summer Dress", price: "6200", image: "/images/trending2.jpg" },
    {
      name: "Casual Co-ord Set",
      price: "5800",
      image: "/images/trending3.jpg",
    },
    { name: "Elegant Abaya", price: "7500", image: "/images/trending4.jpg" },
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

  showFeaturedSection: true,
  showSaleSection: true,
  showTagSections: true,
  showAllProductsSection: true,
};

function AdminHomepageEditor() {
  const [content, setContent] = useState(defaultContent);
  const [settingId, setSettingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState({});
  const [uploadProgress, setUploadProgress] = useState({});

  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

  // LOAD HOMEPAGE SETTINGS FROM MONGODB
  useEffect(() => {
    const loadHomepageSettings = async () => {
      try {
        const response = await fetch(`${API_URL}/settings`);

        if (!response.ok) {
          throw new Error("Unable to fetch homepage settings.");
        }

        const settings = await response.json();

        // Find homepage settings document
        const homepageSetting = settings.find(
          (setting) =>
            setting.id === "homepageSettings" ||
            setting.key === "homepageSettings" ||
            setting.name === "homepageSettings" ||
            (setting.value &&
              typeof setting.value === "object" &&
              setting.value.heroHeading !== undefined) ||
            setting.heroHeading !== undefined,
        );

        if (homepageSetting) {
          setSettingId(homepageSetting._id);

          const saved =
            homepageSetting.value && typeof homepageSetting.value === "object"
              ? homepageSetting.value
              : homepageSetting;

          setContent({
            ...defaultContent,
            ...saved,
            features: saved.features || defaultContent.features,
            trendingItems: saved.trendingItems || defaultContent.trendingItems,
          });
        } else {
          // Fallback to previously saved local homepage content
          let saved = {};

          try {
            saved = JSON.parse(localStorage.getItem("elan-homepage") || "{}");
          } catch {
            saved = {};
          }

          setContent({
            ...defaultContent,
            ...saved,
            features: saved.features || defaultContent.features,
            trendingItems: saved.trendingItems || defaultContent.trendingItems,
          });
        }
      } catch (error) {
        console.error("Homepage settings error:", error);

        // Fallback if API is unavailable
        try {
          const saved = JSON.parse(
            localStorage.getItem("elan-homepage") || "{}",
          );

          setContent({
            ...defaultContent,
            ...saved,
            features: saved.features || defaultContent.features,
            trendingItems: saved.trendingItems || defaultContent.trendingItems,
          });
        } catch {
          setContent(defaultContent);
        }
      } finally {
        setLoading(false);
      }
    };

    loadHomepageSettings();
  }, []);

  // NORMAL INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setContent((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // SECTION VISIBILITY
  const handleToggle = (name) => {
    setContent((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  // UPDATE ITEMS
  const updateItem = (section, index, field, value) => {
    setContent((prev) => ({
      ...prev,
      [section]: prev[section].map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    }));
  };

  // ADD ITEM
  const addItem = (section, newItem) => {
    setContent((prev) => ({
      ...prev,
      [section]: [...prev[section], newItem],
    }));
  };

  // REMOVE ITEM
  const removeItem = (section, index) => {
    setContent((prev) => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== index),
    }));
  };

  // CLOUDINARY UPLOAD
  const handleImageUpload = (file, uploadKey, onSuccess) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5 MB.");
      return;
    }

    if (!cloudName || !uploadPreset) {
      alert("Cloudinary configuration missing. Please check your .env file.");
      return;
    }

    setUploading((prev) => ({ ...prev, [uploadKey]: true }));
    setUploadProgress((prev) => ({ ...prev, [uploadKey]: 0 }));

    const xhr = new XMLHttpRequest();
    const data = new FormData();

    data.append("file", file);
    data.append("upload_preset", uploadPreset);
    data.append("folder", "elan_homepage");

    xhr.open(
      "POST",
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    );

    xhr.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable) {
        setUploadProgress((prev) => ({
          ...prev,
          [uploadKey]: Math.round((event.loaded / event.total) * 100),
        }));
      }
    });

    xhr.onload = () => {
      let response;

      try {
        response = JSON.parse(xhr.responseText);
      } catch {
        response = {};
      }

      if (xhr.status >= 200 && xhr.status < 300 && response.secure_url) {
        onSuccess(response.secure_url);

        setUploadProgress((prev) => ({
          ...prev,
          [uploadKey]: 100,
        }));
      } else {
        alert(response.error?.message || "Image upload failed.");
      }

      setUploading((prev) => ({
        ...prev,
        [uploadKey]: false,
      }));
    };

    xhr.onerror = () => {
      alert("Network error. Unable to upload image.");

      setUploading((prev) => ({
        ...prev,
        [uploadKey]: false,
      }));
    };

    xhr.send(data);
  };

  // UPLOAD MAIN IMAGES
  const uploadContentImage = (file, name) => {
    handleImageUpload(file, name, (url) => {
      setContent((prev) => ({
        ...prev,
        [name]: url,
      }));
    });
  };

  // UPLOAD TRENDING IMAGES
  const uploadTrendingImage = (file, index) => {
    handleImageUpload(file, `trending-${index}`, (url) => {
      updateItem("trendingItems", index, "image", url);
    });
  };

  // SAVE SETTINGS TO MONGODB
  const handleSave = async (e) => {
    e.preventDefault();

    if (Object.values(uploading).some(Boolean)) {
      alert("Please wait until all images finish uploading.");
      return;
    }

    setSaving(true);

    try {
      let response;

      if (settingId) {
        // Update existing homepage settings
        response = await fetch(`${API_URL}/settings/${settingId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(content),
        });
      } else {
        // Create homepage settings if not already present
        response = await fetch(`${API_URL}/settings`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id: "homepageSettings",
            key: "homepageSettings",
            ...content,
          }),
        });
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save homepage settings.");
      }

      // Save returned MongoDB ID for future updates
      if (data.setting?._id) {
        setSettingId(data.setting._id);
      }

      localStorage.setItem("elan-homepage", JSON.stringify(content));

      window.dispatchEvent(new Event("announcement-updated"));
      window.dispatchEvent(new Event("homepage-updated"));

      alert("Homepage updated successfully!");
    } catch (error) {
      console.error("Homepage save error:", error);
      alert(
        error.message || "Unable to save homepage settings. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  // NORMAL INPUT
  const input = (label, name, placeholder = "") => (
    <div className="homepage-editor-field">
      <label>{label}</label>
      <input
        name={name}
        value={content[name] || ""}
        onChange={handleChange}
        placeholder={placeholder}
      />
    </div>
  );

  // TEXTAREA
  const textarea = (label, name, placeholder = "") => (
    <div className="homepage-editor-field homepage-editor-full">
      <label>{label}</label>
      <textarea
        name={name}
        value={content[name] || ""}
        onChange={handleChange}
        placeholder={placeholder}
        rows="3"
      />
    </div>
  );

  // REUSABLE IMAGE UPLOAD FIELD
  const imageInput = (label, name, imageValue, onRemove, onUpload) => (
    <div className="homepage-editor-field homepage-image-field">
      <label>{label}</label>

      <div className="homepage-image-upload-box">
        <label className="homepage-upload-btn">
          <Upload size={15} />
          {uploading[name] ? "Uploading..." : "Choose Image"}

          <input
            type="file"
            accept="image/*"
            hidden
            disabled={uploading[name]}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUpload(file);
              e.target.value = "";
            }}
          />
        </label>

        {uploading[name] && (
          <div className="homepage-upload-status">
            Uploading {uploadProgress[name] || 0}%
          </div>
        )}
      </div>

      {imageValue && (
        <div className="homepage-image-preview-wrap">
          <img
            src={imageValue}
            alt={label}
            className="homepage-image-preview"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />

          <button
            type="button"
            className="homepage-image-remove"
            onClick={onRemove}
            title="Remove Image"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );

  // VISIBILITY CONTROL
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
    <div className="admin-products-page homepage-editor-page">
      {/* HEADER */}
      <div className="admin-products-header">
        <div>
          <h1>Homepage Editor</h1>
        </div>

        <Link to="/admin" className="admin-back-link">
          <ArrowLeft size={18} />
          Dashboard
        </Link>
      </div>

      <form className="homepage-editor-form" onSubmit={handleSave}>
        {/* HERO SECTION */}
        <section className="homepage-editor-section">
          <div className="homepage-section-heading">
            <h2>Hero Section</h2>
            <p>Main homepage banner content.</p>
          </div>

          <div className="homepage-editor-grid">
            {input("Small Heading", "heroSubtitle")}
            {input("Main Heading", "heroHeading")}
            {textarea("Description", "heroDescription")}
            {input("Button Text", "heroButton")}
          </div>
        </section>

        {/* FASHION BANNER */}
        <section className="homepage-editor-section">
          <div className="homepage-section-heading">
            <h2>Fashion Banner / Introduction</h2>
            <p>Customize your fashion introduction banner.</p>
          </div>

          <div className="homepage-editor-grid">
            {input("Small Heading", "bannerLabel")}
            {input("Main Heading", "bannerHeading")}
            {textarea("Description", "bannerDescription")}

            {imageInput(
              "Banner Image",
              "bannerImage",
              content.bannerImage,
              () => setContent((prev) => ({ ...prev, bannerImage: "" })),
              (file) => uploadContentImage(file, "bannerImage"),
            )}
          </div>
        </section>

        {/* CATEGORY IMAGES */}
        <section className="homepage-editor-section">
          <div className="homepage-section-heading">
            <h2>Category Images</h2>
            <p>Upload images for your store categories.</p>
          </div>

          <div className="homepage-editor-grid">
            {imageInput(
              "Clothing Image",
              "clothingImage",
              content.clothingImage,
              () => setContent((prev) => ({ ...prev, clothingImage: "" })),
              (file) => uploadContentImage(file, "clothingImage"),
            )}

            {imageInput(
              "Bags Image",
              "bagsImage",
              content.bagsImage,
              () => setContent((prev) => ({ ...prev, bagsImage: "" })),
              (file) => uploadContentImage(file, "bagsImage"),
            )}

            {imageInput(
              "Shoes Image",
              "shoesImage",
              content.shoesImage,
              () => setContent((prev) => ({ ...prev, shoesImage: "" })),
              (file) => uploadContentImage(file, "shoesImage"),
            )}

            {imageInput(
              "Accessories Image",
              "accessoriesImage",
              content.accessoriesImage,
              () => setContent((prev) => ({ ...prev, accessoriesImage: "" })),
              (file) => uploadContentImage(file, "accessoriesImage"),
            )}
          </div>
        </section>

        {/* ANNOUNCEMENT */}
        <section className="homepage-editor-section">
          <div className="homepage-section-heading">
            <h2>Scrolling Announcement Bar</h2>
          </div>

          <div className="homepage-editor-grid">
            {input(
              "Announcement Text",
              "announcement",
              "Enter announcement text",
            )}
          </div>
        </section>

        {/* FEATURES */}
        <section className="homepage-editor-section">
          <div className="homepage-section-heading">
            <h2>Why Choose Section</h2>
            <p>Manage the benefits shown on your homepage.</p>
          </div>

          <div className="homepage-editor-grid">
            {input("Section Heading", "featuresHeading")}
          </div>

          <div className="homepage-items-grid">
            {content.features.map((item, index) => (
              <div className="homepage-edit-item" key={index}>
                <div className="homepage-item-heading">
                  <h3>Feature {index + 1}</h3>

                  <button
                    type="button"
                    className="homepage-remove-icon"
                    onClick={() => removeItem("features", index)}
                    title="Remove Feature"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="homepage-editor-grid">
                  <div className="homepage-editor-field">
                    <label>Icon / Emoji</label>
                    <input
                      value={item.icon}
                      onChange={(e) =>
                        updateItem("features", index, "icon", e.target.value)
                      }
                    />
                  </div>

                  <div className="homepage-editor-field">
                    <label>Title</label>
                    <input
                      value={item.title}
                      onChange={(e) =>
                        updateItem("features", index, "title", e.target.value)
                      }
                    />
                  </div>

                  <div className="homepage-editor-field homepage-editor-full">
                    <label>Description</label>
                    <textarea
                      rows="2"
                      value={item.text}
                      onChange={(e) =>
                        updateItem("features", index, "text", e.target.value)
                      }
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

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
            <Plus size={16} />
            Add Feature
          </button>
        </section>

        {/* CUSTOMER FAVORITES */}
        <section className="homepage-editor-section">
          <div className="homepage-section-heading">
            <h2>Customer Favorites</h2>
            <p>Manage products displayed in this section.</p>
          </div>

          <div className="homepage-editor-grid">
            {input("Small Heading", "trendingLabel")}
            {input("Section Heading", "trendingHeading")}
            {textarea("Description", "trendingDescription")}
            {input("Button Text", "trendingButton")}
          </div>

          <div className="homepage-items-grid">
            {content.trendingItems.map((item, index) => (
              <div className="homepage-edit-item" key={index}>
                <div className="homepage-item-heading">
                  <h3>Favorite Product {index + 1}</h3>

                  <button
                    type="button"
                    className="homepage-remove-icon"
                    onClick={() => removeItem("trendingItems", index)}
                    title="Remove Product"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="homepage-editor-grid">
                  <div className="homepage-editor-field">
                    <label>Product Name</label>
                    <input
                      value={item.name}
                      onChange={(e) =>
                        updateItem(
                          "trendingItems",
                          index,
                          "name",
                          e.target.value,
                        )
                      }
                    />
                  </div>

                  <div className="homepage-editor-field">
                    <label>Price (PKR)</label>
                    <input
                      type="number"
                      value={item.price}
                      onChange={(e) =>
                        updateItem(
                          "trendingItems",
                          index,
                          "price",
                          e.target.value,
                        )
                      }
                    />
                  </div>

                  {imageInput(
                    "Product Image",
                    `trending-${index}`,
                    item.image,
                    () => updateItem("trendingItems", index, "image", ""),
                    (file) => uploadTrendingImage(file, index),
                  )}
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="homepage-add-btn"
            onClick={() =>
              addItem("trendingItems", {
                name: "New Product",
                price: "0",
                image: "",
              })
            }
          >
            <Plus size={16} />
            Add Favorite Product
          </button>
        </section>

        {/* PRODUCT VISIBILITY */}
        <section className="homepage-editor-section">
          <div className="homepage-section-heading">
            <h2>Product Sections</h2>
            <p>
              Select which product sections should appear on your homepage.
              Product details and tags are managed in Admin Products.
            </p>
          </div>

          <div className="homepage-visibility-grid">
            {visibilityControl("Show Featured Products", "showFeaturedSection")}
            {visibilityControl("Show On Sale Products", "showSaleSection")}
            {visibilityControl("Show Special Tag Sections", "showTagSections")}
            {visibilityControl("Show All Products", "showAllProductsSection")}
          </div>
        </section>

        {/* COUPON PROMOTION */}
        <section className="homepage-editor-section">
          <div className="homepage-section-heading">
            <h2>Coupon Promotion Banner</h2>
          </div>

          <div className="homepage-editor-grid">
            {input("Small Heading", "promoLabel")}
            {input("Main Heading", "promoHeading")}
            {textarea("Description", "promoDescription")}
            {input("Button Text", "promoButton")}

            {imageInput(
              "Promotion Background Image",
              "promoImage",
              content.promoImage,
              () => setContent((prev) => ({ ...prev, promoImage: "" })),
              (file) => uploadContentImage(file, "promoImage"),
            )}
          </div>
        </section>

        {/* REVIEWS */}
        <section className="homepage-editor-section">
          <div className="homepage-section-heading">
            <h2>Customer Reviews Section</h2>
            <p>
              Individual customer reviews and approval are managed in Admin
              Reviews.
            </p>
          </div>

          <div className="homepage-editor-grid">
            {input("Section Heading", "testimonialsHeading")}
          </div>
        </section>

        {/* NEWSLETTER */}
        <section className="homepage-editor-section">
          <div className="homepage-section-heading">
            <h2>Newsletter Section</h2>
          </div>

          <div className="homepage-editor-grid">
            {input("Heading", "newsletterHeading")}
            {textarea("Description", "newsletterDescription")}
            {input("Button Text", "newsletterButton")}
          </div>
        </section>

        {/* SAVE */}
        <div className="homepage-editor-save-area">
          <button
            type="submit"
            className="homepage-save-btn"
            disabled={saving || Object.values(uploading).some(Boolean)}
          >
            <Save size={18} />
            {saving ? "Saving..." : "Save Homepage Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AdminHomepageEditor;

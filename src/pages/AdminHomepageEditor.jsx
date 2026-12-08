import { useState } from "react";
import { Link } from "react-router-dom";
import { Save, ArrowLeft, Image } from "lucide-react";

function AdminHomepageEditor() {
  const defaultContent = {
    heroHeading: "Discover Your Personal Style",
    heroSubtitle: "THE NEW FASHION EXPERIENCE",
    heroDescription: "Elegance is an attitude. Make every moment yours.",
    heroButton: "Explore Now",
    bannerLabel: "STYLE THAT SPEAKS",
    bannerHeading: "Fashion Made For You",
    bannerDescription:
      "Explore thoughtfully selected pieces.",
    bannerImage: "/images/center.jpg",
    announcement: "FREE SHIPPING ON ORDERS ABOVE RS. 5000",
    clothingImage: "/images/clothing.jpg",
    bagsImage: "/images/bags.jpg",
    shoesImage: "/images/shoes.jpg",
    accessoriesImage: "/images/jewllery.jpg",
  };

  const [content, setContent] = useState(() => {
    return {
      ...defaultContent,
      ...JSON.parse(localStorage.getItem("elan-homepage") || "{}"),
    };
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setContent({
      ...content,
      [name]: value,
    });
  };

  const handleSave = (e) => {
    e.preventDefault();

    localStorage.setItem("elan-homepage", JSON.stringify(content));

    alert("Homepage content saved successfully!");
  };

  return (
    <div className="admin-products-page">
      <div className="admin-products-header">
        <div>
          <p>STORE CUSTOMIZATION</p>
          <h1>Homepage Editor</h1>
          <span>Edit your homepage content and images.</span>
        </div>

        <Link to="/admin" className="admin-back-link">
          <ArrowLeft size={18} /> Dashboard
        </Link>
      </div>

      <form className="homepage-editor-form" onSubmit={handleSave}>
        <section className="homepage-editor-section">
          <h2>Hero Section</h2>

          <label>Small Heading</label>
          <input
            name="heroSubtitle"
            value={content.heroSubtitle}
            onChange={handleChange}
          />

          <label>Main Heading</label>
          <input
            name="heroHeading"
            value={content.heroHeading}
            onChange={handleChange}
          />

          <label>Description</label>
          <textarea
            name="heroDescription"
            value={content.heroDescription}
            onChange={handleChange}
          />

          <label>Button Text</label>
          <input
            name="heroButton"
            value={content.heroButton}
            onChange={handleChange}
          />
        </section>

        <section className="homepage-editor-section">
          <h2>Fashion Banner</h2>

          <label>Small Heading</label>
          <input
            name="bannerLabel"
            value={content.bannerLabel}
            onChange={handleChange}
          />

          <label>Main Heading</label>
          <input
            name="bannerHeading"
            value={content.bannerHeading}
            onChange={handleChange}
          />

          <label>Description</label>
          <textarea
            name="bannerDescription"
            value={content.bannerDescription}
            onChange={handleChange}
          />

          <label>Banner Image Path</label>
          <input
            name="bannerImage"
            value={content.bannerImage}
            onChange={handleChange}
            placeholder="/images/center.jpg"
          />

          {content.bannerImage && (
            <img
              src={content.bannerImage}
              alt="Banner preview"
              className="homepage-image-preview"
            />
          )}
        </section>

        <section className="homepage-editor-section">
          <h2>Category Images</h2>

          <label>Clothing Image Path</label>
          <input
            name="clothingImage"
            value={content.clothingImage}
            onChange={handleChange}
          />

          <label>Bags Image Path</label>
          <input
            name="bagsImage"
            value={content.bagsImage}
            onChange={handleChange}
          />

          <label>Shoes Image Path</label>
          <input
            name="shoesImage"
            value={content.shoesImage}
            onChange={handleChange}
          />

          <label>Accessories Image Path</label>
          <input
            name="accessoriesImage"
            value={content.accessoriesImage}
            onChange={handleChange}
          />
        </section>

        <section className="homepage-editor-section">
          <h2>Announcement Bar</h2>

          <label>Announcement Text</label>
          <input
            name="announcement"
            value={content.announcement}
            onChange={handleChange}
          />
        </section>

        <button type="submit" className="homepage-save-btn">
          <Save size={18} /> Save Homepage Changes
        </button>
      </form>
    </div>
  );
}

export default AdminHomepageEditor;

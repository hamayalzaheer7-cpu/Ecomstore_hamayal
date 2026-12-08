import { useState } from "react";
import Category from "../Components/Category";

function Home() {
  const defaultContent = {
    heroHeading: "Discover Your Personal Style",
    heroSubtitle: "THE NEW FASHION EXPERIENCE",
    heroDescription: "Elegance is an attitude. Make every moment yours.",
    heroButton: "Explore Now",
    bannerLabel: "STYLE THAT SPEAKS",
    bannerHeading: "Fashion Made For You",
    bannerDescription:
      "Explore thoughtfully selected pieces that bring confidence and elegance to your everyday wardrobe.",
    bannerImage: "/images/center.jpg",
    clothingImage: "/images/clothing.jpg",
    bagsImage: "/images/bags.jpg",
    shoesImage: "/images/shoes.jpg",
    accessoriesImage: "/images/jewllery.jpg",
  };

  const [selectedCategory, setSelectedCategory] = useState("All");

  const savedContent = JSON.parse(
    localStorage.getItem("elan-homepage") || "{}",
  );

  const content = { ...defaultContent, ...savedContent };

  return (
    <main>
      {/* HERO SECTION */}
      <section className="hero">
        <video autoPlay muted loop playsInline className="hero-video">
          <source src="/videos/hero-video.mp4" type="video/mp4" />
        </video>

        <div className="hero-content">
          <p>{content.heroSubtitle}</p>

          <h1>{content.heroHeading}</h1>

          <p>{content.heroDescription}</p>

          <a href="/new-arrivals" className="hero-btn">
            {content.heroButton}
          </a>
        </div>
      </section>

      {/* FASHION BANNER */}
      <section className="fashion-banner" id="about">
        <div className="banner-image">
          <img src={content.bannerImage} alt="ELAN Fashion Collection" />
        </div>

        <div className="banner-content">
          <p>{content.bannerLabel}</p>

          <h2>{content.bannerHeading}</h2>

          <p>{content.bannerDescription}</p>

          <a href="/new-arrivals">Discover More →</a>
        </div>
      </section>

      {/* CATEGORIES */}
      <Category
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        categories={[
          {
            name: "Clothing",
            image: content.clothingImage,
          },
          {
            name: "Bags",
            image: content.bagsImage,
          },
          {
            name: "Shoes",
            image: content.shoesImage,
          },
          {
            name: "Accessories",
            image: content.accessoriesImage,
          },
        ]}
      />
    </main>
  );
}

export default Home;

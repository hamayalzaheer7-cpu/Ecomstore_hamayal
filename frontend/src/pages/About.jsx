import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import {
  Heart,
  Sparkles,
  ShoppingBag,
  ShieldCheck,
  Truck,
  Gem,
} from "lucide-react";

function About() {
  const [brandName, setBrandName] = useState("ÉLAN STUDIO");

  // LOAD STORE NAME FROM MONGODB API
  useEffect(() => {
    const fetchStoreSettings = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/settings");

        if (!response.ok) {
          throw new Error("Unable to fetch store settings.");
        }

        const result = await response.json();

        const allSettings = Array.isArray(result)
          ? result
          : result.settings || [result];

        const storeSettings = allSettings.find(
          (item) =>
            item.id === "storeSettings" ||
            item.key === "storeSettings" ||
            item._id === "storeSettings",
        );

        if (storeSettings) {
          setBrandName(storeSettings.storeName?.trim() || "ÉLAN STUDIO");
        }
      } catch (error) {
        console.error("About Settings Error:", error);
      }
    };

    fetchStoreSettings();
  }, []);

  return (
    <main className="about-page">
      {/* Hero Section */}
      <section className="about-heading">
        <p className="about-label">WELCOME TO {brandName.toUpperCase()}</p>
        <h1>Fashion That Feels Like You.</h1>
        <p>
          Discover your style, express your personality and feel confident in
          every moment.
        </p>
        <div className="about-line"></div>
      </section>

      {/* Our Story */}
      <section className="about-story">
        <div className="about-image">
          <img src="/images/jewllery.jpg" alt={`${brandName} Collection`} />
        </div>

        <div className="about-content">
          <p className="about-label">OUR STORY</p>
          <h2>More Than Just Fashion</h2>

          <p>
            {brandName} is an online fashion destination created for people who
            love expressing themselves through style. We believe fashion is more
            than clothing — it's a way to show who you are.
          </p>

          <p>
            Our goal is to bring stylish, versatile and beautiful collections
            together in one place, making your shopping experience simple and
            enjoyable.
          </p>

          <span className="about-signature">{brandName} ♡</span>
        </div>
      </section>

      {/* Mission and Vision */}
      <section className="about-mission">
        <p className="about-label">OUR PURPOSE</p>
        <h2>Style with Confidence. Shop with Ease.</h2>
        <p>
          Our mission is to make fashion accessible, inspire confidence and help
          everyone find a style that feels truly their own.
        </p>

        <div className="about-vision">
          <div>
            <h3>Our Mission</h3>
            <p>
              To offer beautiful fashion collections with a simple, comfortable
              and enjoyable shopping experience.
            </p>
          </div>

          <div>
            <h3>Our Vision</h3>
            <p>
              To become a trusted fashion destination where personal style meets
              quality, creativity and confidence.
            </p>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="about-why">
        <p className="about-label">THE {brandName.toUpperCase()} EXPERIENCE</p>
        <h2>Why Choose {brandName}?</h2>
        <p className="about-section-text">
          We focus on making every part of your shopping journey special.
        </p>

        <div className="about-benefits">
          <div className="about-benefit">
            <Gem size={30} />
            <h3>Curated Collections</h3>
            <p>Fashion pieces selected to complement your personal style.</p>
          </div>

          <div className="about-benefit">
            <ShoppingBag size={30} />
            <h3>Easy Shopping</h3>
            <p>A simple and convenient way to discover your favorite styles.</p>
          </div>

          <div className="about-benefit">
            <ShieldCheck size={30} />
            <h3>Trusted Experience</h3>
            <p>
              We aim to make every shopping experience comfortable and reliable.
            </p>
          </div>

          <div className="about-benefit">
            <Truck size={30} />
            <h3>Convenient Delivery</h3>
            <p>Enjoy a smooth shopping journey from browsing to delivery.</p>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="about-values">
        <p className="about-label">WHAT WE BELIEVE IN</p>
        <h2>Our Values</h2>

        <div className="about-values-grid">
          <div>
            <Heart size={25} />
            <h3>Individuality</h3>
            <p>Every person has a unique style worth celebrating.</p>
          </div>

          <div>
            <Sparkles size={25} />
            <h3>Creativity</h3>
            <p>We believe fashion is a beautiful form of self-expression.</p>
          </div>

          <div>
            <Gem size={25} />
            <h3>Quality</h3>
            <p>We value thoughtful selections and attention to detail.</p>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="about-cta">
        <p className="about-label">YOUR STYLE JOURNEY STARTS HERE</p>
        <h2>Discover Something Beautiful.</h2>
        <p>
          Find pieces that reflect your personality and make every moment feel
          special.
        </p>
        <Link to="/new-arrivals" className="about-shop-btn">
          Explore Collection
        </Link>
      </section>
    </main>
  );
}

export default About;

import { useState, useEffect } from "react";
import { collection, onSnapshot } from "firebase/firestore";

import Category from "../Components/Category";
import { db } from "../Config/firebase";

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

    announcement: "USE OUR COUPONS & ENJOY EXCLUSIVE DISCOUNTS",

    featuresHeading: "Why Choose ELAN",
    features: [
      {
        icon: "🚚",
        title: "Free Shipping",
        text: "Enjoy free delivery on orders above Rs. 5,000.",
      },
      {
        icon: "↩️",
        title: "Easy Returns",
        text: "Return within 7 days.",
      },
      {
        icon: "✨",
        title: "Premium Quality",
        text: "Carefully selected fabrics and finishing.",
      },
      {
        icon: "🔒",
        title: "Secure Payment",
        text: "Cash on delivery and secure payment options.",
      },
    ],

    trendingLabel: "TRENDING NOW",
    trendingHeading: "Customer Favorites",
    trendingDescription: "Discover the pieces our customers love this season.",
    trendingItems: [
      { name: "Classic Kurta", price: "4500", image: "/images/kurti.jpg" },
      { name: "Summer Dress", price: "6200", image: "/images/clothing1.jpg" },
      {
        name: "Casual Co-ord Set",
        price: "5800",
        image: "/images/cord.jpg",
      },
      { name: "Elegant Abaya", price: "7500", image: "/images/abaya.jpg" },
    ],
    trendingButton: "View All Products",

    promoLabel: "EXCLUSIVE COUPONS",
    promoHeading: "Use Our Coupons & Save More",
    promoDescription:
      "Explore our latest collection and enjoy exclusive discounts with available coupons.",
    promoButton: "Explore Collection",
    promoImage: "/images/promo.jpg",

    testimonialsHeading: "What Our Customers Say",

    newsletterHeading: "Join the ELAN Family",
    newsletterDescription:
      "Subscribe to get early access to new arrivals, offers and style tips.",
    newsletterButton: "Subscribe",
  };

  const [content] = useState(() => {
    const saved = JSON.parse(localStorage.getItem("elan-homepage") || "{}");
    return { ...defaultContent, ...saved };
  });

  const [reviews, setReviews] = useState([]);

  // Load approved reviews from Firebase
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "reviews"),
      (snapshot) => {
        const loadedReviews = snapshot.docs.map((item) => ({
          ...item.data(),
          firestoreId: item.id,
        }));

        const approvedReviews = loadedReviews.filter(
          (review) =>
            (review.status === "approved" || !review.status) &&
            review.showOnHome !== false,
        );

        setReviews(approvedReviews);
      },
      (firebaseError) => {
        console.log("Homepage Reviews Error:", firebaseError);
      },
    );

    return () => unsubscribe();
  }, []);

  const categories = [
    {
      name: "Clothing",
      image: content.clothingImage || "/images/clothing2.jpg",
    },
    { name: "Bags", image: content.bagsImage || "/images/handbag.jpg" },
    { name: "Shoes", image: content.shoesImage || "/images/shoe1.jpg" },
    {
      name: "Accessories",
      image: content.accessoriesImage || "/images/ring.jpg",
    },
  ];

  const testimonials =
    reviews.length > 0
      ? reviews
      : [
          {
            id: "default-1",
            customerName: "Ayesha K.",
            city: "Lahore",
            reviewText: "Beautiful quality and perfect fitting.",
          },
          {
            id: "default-2",
            customerName: "Sara M.",
            city: "Faisalabad",
            reviewText: "Fast delivery and premium fabric.",
          },
          {
            id: "default-3",
            customerName: "Hina R.",
            city: "Karachi",
            reviewText: "Elegant designs and helpful customer service.",
          },
        ];

  const handleSubscribe = (e) => {
    e.preventDefault();
    alert("Thank you for subscribing!");
    e.target.reset();
  };

  return (
    <main>
      {/* HERO */}
      <section className="hero">
        <video autoPlay muted loop playsInline className="hero-video">
          <source src="/videos/hero.mp4" type="video/mp4" />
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

      {/* FEATURES */}
      <section className="features">
        <h2 className="section-title">{content.featuresHeading}</h2>

        <div className="features-grid">
          {content.features.map((feature, index) => (
            <div className="feature-card" key={index}>
              <span className="feature-icon">{feature.icon}</span>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </div>
          ))}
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
      <Category categories={categories} />

      {/* CUSTOMER FAVORITES */}
      <section className="trending">
        <div className="trending-header">
          <p>{content.trendingLabel}</p>
          <h2>{content.trendingHeading}</h2>
          <p>{content.trendingDescription}</p>
        </div>

        <div className="trending-grid">
          {content.trendingItems.map((item, index) => (
            <div className="trending-card" key={index}>
              <div className="trending-image">
                <img
                  src={item.image}
                  alt={item.name}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
              <h3>{item.name}</h3>
              <p className="trending-price">
                Rs. {Number(item.price || 0).toLocaleString("en-PK")}
              </p>
            </div>
          ))}
        </div>

        <div className="trending-footer">
          <a href="/new-arrivals" className="hero-btn">
            {content.trendingButton}
          </a>
        </div>
      </section>

      {/* COUPON PROMOTION */}
      <section
        className="promo-banner"
        style={{ backgroundImage: `url(${content.promoImage})` }}
      >
        <div className="promo-overlay">
          <p>{content.promoLabel}</p>
          <h2>{content.promoHeading}</h2>
          <p>{content.promoDescription}</p>
          <a href="/new-arrivals" className="hero-btn">
            {content.promoButton}
          </a>
        </div>
      </section>

      {/* CUSTOMER REVIEWS */}
      <section className="testimonials">
        <h2 className="section-title">{content.testimonialsHeading}</h2>

        <div className="testimonials-grid">
          {testimonials.map((review, index) => (
            <div
              className="testimonial-card"
              key={review.firestoreId || review.id || index}
            >
              <p className="testimonial-text">
                “{review.reviewText || review.text}”
              </p>

              <h4>{review.customerName || review.name || "Customer"}</h4>

              <span>{review.city || "ELAN Customer"}</span>
            </div>
          ))}
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="newsletter">
        <h2>{content.newsletterHeading}</h2>
        <p>{content.newsletterDescription}</p>

        <form className="newsletter-form" onSubmit={handleSubscribe}>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            required
          />

          <button type="submit">{content.newsletterButton}</button>
        </form>
      </section>
    </main>
  );
}

export default Home;

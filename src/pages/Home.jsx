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

    featuresHeading: "Why Choose ELAN",
    features: [
      {
        icon: "🚚",
        title: "Free Shipping",
        text: "Enjoy free delivery on all orders above Rs. 5,000.",
      },
      {
        icon: "↩️",
        title: "Easy Returns",
        text: "Not the right fit? Return within 7 days, hassle free.",
      },
      {
        icon: "✨",
        title: "Premium Quality",
        text: "Carefully selected fabrics and finishing in every piece.",
      },
      {
        icon: "🔒",
        title: "Secure Payment",
        text: "Cash on delivery and safe online payment options.",
      },
    ],

    trendingLabel: "TRENDING NOW",
    trendingHeading: "Customer Favorites",
    trendingDescription:
      "The pieces everyone is talking about this season, handpicked for you.",
    trendingItems: [
      {
        name: "Classic Kurta",
        price: "Rs. 4,500",
        image: "/images/trending1.jpg",
      },
      {
        name: "Summer Dress",
        price: "Rs. 6,200",
        image: "/images/trending2.jpg",
      },
      {
        name: "Casual Co-ord Set",
        price: "Rs. 5,800",
        image: "/images/trending3.jpg",
      },
      {
        name: "Elegant Abaya",
        price: "Rs. 7,500",
        image: "/images/trending4.jpg",
      },
    ],
    trendingButton: "View All Products",

    promoLabel: "LIMITED TIME OFFER",
    promoHeading: "Up to 30% Off New Season",
    promoDescription:
      "Refresh your wardrobe with exclusive seasonal discounts. Hurry, offer ends soon.",
    promoButton: "Shop the Sale",
    promoImage: "/images/promo.jpg",

    testimonialsHeading: "What Our Customers Say",
    testimonials: [
      {
        name: "Ayesha K.",
        city: "Lahore",
        text: "Beautiful quality and the fitting is perfect. I get compliments every time I wear ELAN.",
      },
      {
        name: "Sara M.",
        city: "Faisalabad",
        text: "Fast delivery and the fabric feels so premium. Definitely ordering again.",
      },
      {
        name: "Hina R.",
        city: "Karachi",
        text: "Elegant designs at fair prices. The customer service was also very helpful.",
      },
    ],

    newsletterHeading: "Join the ELAN Family",
    newsletterDescription:
      "Subscribe to get early access to new arrivals, offers and style tips.",
    newsletterButton: "Subscribe",
  };

  const savedContent = JSON.parse(
    localStorage.getItem("elan-homepage") || "{}",
  );

  const content = { ...defaultContent, ...savedContent };

  const handleSubscribe = (e) => {
    e.preventDefault();
    const email = e.target.elements.email.value;
    if (!email) return;
    alert("Thank you for subscribing!");
    e.target.reset();
  };

  return (
    <main>
      {/* HERO SECTION */}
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

      {/* FEATURES STRIP */}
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
      <Category />

      {/* TRENDING PRODUCTS */}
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
                <img src={item.image} alt={item.name} />
              </div>
              <h3>{item.name}</h3>
              <p className="trending-price">{item.price}</p>
            </div>
          ))}
        </div>

        <div className="trending-footer">
          <a href="/new-arrivals" className="hero-btn">
            {content.trendingButton}
          </a>
        </div>
      </section>

      {/* PROMO BANNER */}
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

      {/* TESTIMONIALS */}
      <section className="testimonials">
        <h2 className="section-title">{content.testimonialsHeading}</h2>
        <div className="testimonials-grid">
          {content.testimonials.map((t, index) => (
            <div className="testimonial-card" key={index}>
              <p className="testimonial-text">“{t.text}”</p>
              <h4>{t.name}</h4>
              <span>{t.city}</span>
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

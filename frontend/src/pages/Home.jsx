import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Truck,
  RefreshCcw,
  Sparkles,
  ShieldCheck,
  Star,
  Mail,
} from "lucide-react";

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
      { name: "Casual Co-ord Set", price: "5800", image: "/images/cord.jpg" },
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

    showFeaturedSection: true,
    showSaleSection: true,
    showTagSections: true,
    showAllProductsSection: true,
  };

  const [content, setContent] = useState(defaultContent);
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [brandName, setBrandName] = useState("ÉLAN STUDIO");

  // GET SETTINGS FROM MONGODB
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/settings");

        if (!response.ok) {
          throw new Error("Unable to fetch settings.");
        }

        const result = await response.json();

        const allSettings = Array.isArray(result)
          ? result
          : result.settings || [result];

        // Store branding
        const storeSettings = allSettings.find(
          (item) =>
            item.id === "storeSettings" ||
            item.key === "storeSettings" ||
            item._id === "storeSettings",
        );

        if (storeSettings) {
          setBrandName(storeSettings.storeName?.trim() || "ÉLAN STUDIO");
        }

        // Homepage content
        const homepageSettings = allSettings.find(
          (item) =>
            item.id === "homepageSettings" ||
            item.key === "homepageSettings" ||
            item._id === "homepageSettings",
        );

        if (homepageSettings) {
          const savedContent =
            homepageSettings.value && typeof homepageSettings.value === "object"
              ? homepageSettings.value
              : homepageSettings;

          setContent({
            ...defaultContent,
            ...savedContent,
            features: Array.isArray(savedContent.features)
              ? savedContent.features
              : defaultContent.features,
            trendingItems: Array.isArray(savedContent.trendingItems)
              ? savedContent.trendingItems
              : defaultContent.trendingItems,
          });
        } else {
          const saved = JSON.parse(
            localStorage.getItem("elan-homepage") || "{}",
          );

          setContent({
            ...defaultContent,
            ...saved,
            features: Array.isArray(saved.features)
              ? saved.features
              : defaultContent.features,
            trendingItems: Array.isArray(saved.trendingItems)
              ? saved.trendingItems
              : defaultContent.trendingItems,
          });
        }
      } catch (error) {
        console.error("Homepage Settings Error:", error);

        // Use locally saved homepage content if API fails
        try {
          const saved = JSON.parse(
            localStorage.getItem("elan-homepage") || "{}",
          );

          setContent({
            ...defaultContent,
            ...saved,
            features: Array.isArray(saved.features)
              ? saved.features
              : defaultContent.features,
            trendingItems: Array.isArray(saved.trendingItems)
              ? saved.trendingItems
              : defaultContent.trendingItems,
          });
        } catch (localError) {
          console.error("Local Homepage Content Error:", localError);
        }
      }
    };

    fetchSettings();
  }, []);

  // DYNAMIC BRAND HEADINGS
  const featuresHeading =
    content.featuresHeading === "Why Choose ELAN" ||
    content.featuresHeading === "Why Choose ÉLAN STUDIO"
      ? `Why Choose ${brandName}`
      : content.featuresHeading;

  const newsletterHeading =
    content.newsletterHeading === "Join the ELAN Family" ||
    content.newsletterHeading === "Join the ÉLAN Family"
      ? `Join the ${brandName} Family`
      : content.newsletterHeading;

  // LOAD PRODUCTS FROM MONGODB
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/products");

        if (!response.ok) {
          throw new Error("Unable to fetch products.");
        }

        const result = await response.json();

        const loadedProducts = Array.isArray(result)
          ? result
          : result.products || [];

        const visibleProducts = loadedProducts
          .map((product) => ({
            ...product,
            id: product.id || product._id,
          }))
          .filter(
            (product) =>
              product.isHidden !== true && product.showOnStore !== false,
          );

        setProducts(visibleProducts);
      } catch (error) {
        console.error("Homepage Products Error:", error);
      }
    };

    fetchProducts();
  }, []);

  // LOAD APPROVED REVIEWS FROM MONGODB
  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/reviews");

        if (!response.ok) {
          throw new Error("Unable to fetch reviews.");
        }

        const result = await response.json();

        const loadedReviews = Array.isArray(result)
          ? result
          : result.reviews || [];

        const approvedReviews = loadedReviews.filter(
          (review) =>
            (review.status === "approved" || !review.status) &&
            review.showOnHome !== false,
        );

        setReviews(approvedReviews);
      } catch (error) {
        console.error("Homepage Reviews Error:", error);
      }
    };

    fetchReviews();
  }, []);

  // PRODUCT HELPERS
  const getOriginalPrice = (product) => Number(product.price || 0);

  const getDiscount = (product) => Number(product.discountPercent || 0);

  const getFinalPrice = (product) => {
    const originalPrice = getOriginalPrice(product);
    const discount = getDiscount(product);

    if (
      product.salePrice !== undefined &&
      product.salePrice !== "" &&
      Number(product.salePrice) < originalPrice
    ) {
      return Number(product.salePrice);
    }

    return originalPrice - (originalPrice * discount) / 100;
  };

  const getProductImage = (product) => {
    if (product.images && product.images.length > 0) {
      return product.images[0];
    }

    return product.image || "/images/clothing2.jpg";
  };

  const getProductTags = (product) => {
    if (Array.isArray(product.tags)) {
      return product.tags;
    }

    if (typeof product.tags === "string" && product.tags.trim()) {
      return product.tags.split(",").map((tag) => tag.trim());
    }

    return [];
  };

  const isOnSale = (product) =>
    getDiscount(product) > 0 ||
    (product.salePrice !== undefined &&
      product.salePrice !== "" &&
      Number(product.salePrice) < getOriginalPrice(product));

  const formatPrice = (price) => Number(price || 0).toLocaleString("en-PK");

  const featuredProducts = products.filter(
    (product) => product.featured === true || product.isFeatured === true,
  );

  const saleProducts = products.filter(isOnSale);

  const allTags = [
    ...new Set(products.flatMap((product) => getProductTags(product))),
  ].filter(Boolean);

  // CATEGORY IMAGES
  const categories = [
    {
      name: "Clothing",
      image: content.clothingImage || "/images/clothing2.jpg",
    },
    {
      name: "Bags",
      image: content.bagsImage || "/images/handbag.jpg",
    },
    {
      name: "Shoes",
      image: content.shoesImage || "/images/shoe1.jpg",
    },
    {
      name: "Accessories",
      image: content.accessoriesImage || "/images/ring.jpg",
    },
  ];

  // TESTIMONIALS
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

  // NEWSLETTER
  const handleSubscribe = (e) => {
    e.preventDefault();
    alert("Thank you for subscribing!");
    e.target.reset();
  };

  // PRODUCT SECTION
  const renderProductSection = (heading, description, productList) => {
    if (productList.length === 0) return null;

    return (
      <section className="home-v2-products">
        <div className="home-v2-section-heading">
          <div>
            <span className="home-v2-eyebrow">CURATED FOR YOU</span>
            <h2>{heading}</h2>
            <p>{description}</p>
          </div>

          <Link to="/new-arrivals" className="home-v2-text-link">
            Explore All <ArrowRight size={16} />
          </Link>
        </div>

        <div className="home-v2-product-grid">
          {productList.map((product) => {
            const originalPrice = getOriginalPrice(product);
            const finalPrice = getFinalPrice(product);
            const discount = getDiscount(product);
            const stock = Number(product.stock);
            const tags = getProductTags(product);
            const soldOut =
              product.stock !== undefined && product.stock !== "" && stock <= 0;

            return (
              <Link
                to={`/product/${product.id}`}
                className="home-v2-product-card"
                key={product.id}
              >
                <div className="home-v2-product-image">
                  <img
                    src={getProductImage(product)}
                    alt={product.name || product.title || "Product"}
                    onError={(e) => {
                      e.currentTarget.src = "/images/clothing2.jpg";
                    }}
                  />

                  <div className="home-v2-product-badges">
                    {isOnSale(product) && (
                      <span className="home-v2-sale-badge">
                        {discount > 0 ? `${discount}% OFF` : "ON SALE"}
                      </span>
                    )}

                    {soldOut && (
                      <span className="home-v2-stock-badge">SOLD OUT</span>
                    )}
                  </div>

                  {tags.length > 0 && (
                    <span className="home-v2-tag-badge">{tags[0]}</span>
                  )}

                  <div className="home-v2-product-overlay">
                    <span>
                      View Product <ArrowRight size={15} />
                    </span>
                  </div>
                </div>

                <div className="home-v2-product-info">
                  <h3>{product.name || product.title}</h3>

                  <div className="home-v2-price-row">
                    <strong>Rs. {formatPrice(finalPrice)}</strong>

                    {isOnSale(product) && (
                      <del>Rs. {formatPrice(originalPrice)}</del>
                    )}
                  </div>

                  {!soldOut &&
                    product.stock !== undefined &&
                    product.stock !== "" &&
                    stock > 0 &&
                    stock <= 5 && (
                      <p className="home-v2-low-stock">
                        Only {stock} left in stock
                      </p>
                    )}
                </div>
              </Link>
            );
          })}
        </div>

        <div className="home-v2-section-footer">
          <Link to="/new-arrivals" className="home-v2-outline-btn">
            View All Products <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    );
  };

  return (
    <main className="home-v2">
      {/* ANNOUNCEMENT */}
      <div className="home-v2-announcement">
        <div className="home-v2-announcement-track">
          {[1, 2, 3, 4].map((item) => (
            <span key={item}>
              <Sparkles size={13} />
              {content.announcement}
            </span>
          ))}
        </div>
      </div>

      {/* HERO */}
      <section className="home-v2-hero">
        <video autoPlay muted loop playsInline className="home-v2-hero-video">
          <source src="/videos/hero.mp4" type="video/mp4" />
        </video>

        <div className="home-v2-hero-overlay"></div>

        <div className="home-v2-hero-content">
          <span className="home-v2-hero-label">{content.heroSubtitle}</span>

          <h1>{content.heroHeading}</h1>

          <p>{content.heroDescription}</p>

          <Link to="/new-arrivals" className="home-v2-primary-btn">
            {content.heroButton}
            <ArrowRight size={17} />
          </Link>

          <span className="home-v2-hero-note">
            TIMELESS STYLE. EVERYDAY ELEGANCE.
          </span>
        </div>

        <div className="home-v2-hero-bottom">
          <span>01 — NEW COLLECTION</span>
          <span>DISCOVER YOUR STYLE</span>
        </div>
      </section>

      {/* FEATURES */}
      <section className="home-v2-features">
        <div className="home-v2-section-heading home-v2-centered">
          <div>
            <span className="home-v2-eyebrow">
              {brandName.toUpperCase()} EXPERIENCE
            </span>
            <h2>{featuresHeading}</h2>
          </div>
        </div>

        <div className="home-v2-feature-grid">
          {content.features.map((feature, index) => {
            const icons = [
              <Truck size={25} />,
              <RefreshCcw size={25} />,
              <Sparkles size={25} />,
              <ShieldCheck size={25} />,
            ];

            return (
              <div className="home-v2-feature-card" key={index}>
                <div className="home-v2-feature-icon">
                  {icons[index % icons.length]}
                </div>

                <div>
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* FASHION BANNER */}
      <section className="home-v2-fashion-banner" id="about">
        <div className="home-v2-banner-image">
          <img
            src={content.bannerImage}
            alt="Fashion Collection"
            onError={(e) => {
              e.currentTarget.src = "/images/center.jpg";
            }}
          />
        </div>

        <div className="home-v2-banner-content">
          <span className="home-v2-eyebrow">{content.bannerLabel}</span>
          <h2>{content.bannerHeading}</h2>
          <p>{content.bannerDescription}</p>

          <Link to="/new-arrivals" className="home-v2-dark-link">
            Discover More <ArrowRight size={17} />
          </Link>

          <span className="home-v2-banner-number">É — 01</span>
        </div>
      </section>

      {/* CATEGORIES */}
      <div className="home-v2-categories">
        <Category categories={categories} />
      </div>

      {/* FEATURED PRODUCTS */}
      {content.showFeaturedSection &&
        renderProductSection(
          "Featured Products",
          "Our specially selected products for you.",
          featuredProducts,
        )}

      {/* SALE PRODUCTS */}
      {content.showSaleSection &&
        renderProductSection(
          "Shop The Sale",
          "Discover your favorites at exclusive prices.",
          saleProducts,
        )}

      {/* TAG COLLECTIONS */}
      {content.showTagSections &&
        allTags.map((tag) =>
          renderProductSection(
            tag,
            `Explore our ${tag} collection.`,
            products.filter((product) =>
              getProductTags(product).some(
                (productTag) => productTag.toLowerCase() === tag.toLowerCase(),
              ),
            ),
          ),
        )}

      {/* CUSTOMER FAVORITES */}
      <section className="home-v2-favorites">
        <div className="home-v2-section-heading">
          <div>
            <span className="home-v2-eyebrow">{content.trendingLabel}</span>
            <h2>{content.trendingHeading}</h2>
            <p>{content.trendingDescription}</p>
          </div>

          <Link to="/new-arrivals" className="home-v2-text-link">
            Shop Collection <ArrowRight size={16} />
          </Link>
        </div>

        <div className="home-v2-favorite-grid">
          {content.trendingItems.map((item, index) => (
            <Link
              to="/new-arrivals"
              className="home-v2-favorite-card"
              key={index}
            >
              <div className="home-v2-favorite-image">
                <img
                  src={item.image}
                  alt={item.name}
                  onError={(e) => {
                    e.currentTarget.src = "/images/clothing2.jpg";
                  }}
                />

                <span className="home-v2-favorite-number">0{index + 1}</span>
              </div>

              <div className="home-v2-favorite-info">
                <h3>{item.name}</h3>
                <p>Rs. {formatPrice(item.price)}</p>
                <ArrowRight size={17} />
              </div>
            </Link>
          ))}
        </div>

        <div className="home-v2-section-footer">
          <Link to="/new-arrivals" className="home-v2-outline-btn">
            {content.trendingButton} <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* ALL PRODUCTS */}
      {content.showAllProductsSection &&
        renderProductSection(
          "Explore All Products",
          "Find something special for every occasion.",
          products,
        )}

      {/* PROMOTION */}
      <section
        className="home-v2-promo"
        style={{
          backgroundImage: `url(${content.promoImage})`,
        }}
      >
        <div className="home-v2-promo-overlay">
          <span className="home-v2-eyebrow">{content.promoLabel}</span>
          <h2>{content.promoHeading}</h2>
          <p>{content.promoDescription}</p>

          <Link to="/new-arrivals" className="home-v2-primary-btn">
            {content.promoButton}
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="home-v2-testimonials">
        <div className="home-v2-section-heading home-v2-centered">
          <div>
            <span className="home-v2-eyebrow">KIND WORDS</span>
            <h2>{content.testimonialsHeading}</h2>
            <p>Real experiences from our valued customers.</p>
          </div>
        </div>

        <div className="home-v2-testimonial-grid">
          {testimonials.slice(0, 3).map((review, index) => (
            <div
              className="home-v2-testimonial-card"
              key={review._id || review.id || index}
            >
              <div className="home-v2-stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} size={15} fill="currentColor" />
                ))}
              </div>

              <p className="home-v2-review-text">
                “{review.reviewText || review.text}”
              </p>

              <div className="home-v2-review-customer">
                <div className="home-v2-review-avatar">
                  {(review.customerName || review.name || "C")
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div>
                  <h4>{review.customerName || review.name || "Customer"}</h4>
                  <span>{review.city || "Verified Customer"}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="home-v2-newsletter">
        <div className="home-v2-newsletter-icon">
          <Mail size={27} />
        </div>

        <span className="home-v2-eyebrow">A LITTLE SOMETHING SPECIAL</span>

        <h2>{newsletterHeading}</h2>

        <p>{content.newsletterDescription}</p>

        <form className="home-v2-newsletter-form" onSubmit={handleSubscribe}>
          <input
            type="email"
            name="email"
            placeholder="Enter your email address"
            required
          />

          <button type="submit">
            {content.newsletterButton}
            <ArrowRight size={16} />
          </button>
        </form>

        <span className="home-v2-newsletter-note">
          Stay inspired. Unsubscribe anytime.
        </span>
      </section>
    </main>
  );
}

export default Home;

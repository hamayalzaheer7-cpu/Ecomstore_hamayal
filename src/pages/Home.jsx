import { useState, useEffect } from "react";
import { collection, onSnapshot, doc } from "firebase/firestore";
import { Link } from "react-router-dom";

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

    // Product section visibility settings
    showFeaturedSection: true,
    showSaleSection: true,
    showTagSections: true,
    showAllProductsSection: true,
  };

  const [content, setContent] = useState(defaultContent);
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);

  // LOAD HOMEPAGE CONTENT FROM FIREBASE
  useEffect(() => {
    const unsubscribe = onSnapshot(
      doc(db, "settings", "homepageSettings"),
      (snapshot) => {
        if (snapshot.exists()) {
          const savedContent = snapshot.data();

          setContent({
            ...defaultContent,
            ...savedContent,
            features: savedContent.features || defaultContent.features,
            trendingItems:
              savedContent.trendingItems || defaultContent.trendingItems,
          });
        } else {
          // Use old LocalStorage content if Firebase document does not exist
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
      },
      (error) => {
        console.log("Homepage Content Error:", error);
      },
    );

    return () => unsubscribe();
  }, []);

  // LOAD PRODUCTS FROM FIREBASE
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "products"),
      (snapshot) => {
        const loadedProducts = snapshot.docs.map((item) => ({
          ...item.data(),
          id: item.id,
        }));

        const visibleProducts = loadedProducts.filter(
          (product) =>
            product.isHidden !== true && product.showOnStore !== false,
        );

        setProducts(visibleProducts);
      },
      (error) => {
        console.log("Homepage Products Error:", error);
      },
    );

    return () => unsubscribe();
  }, []);

  // LOAD APPROVED REVIEWS FROM FIREBASE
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
      (error) => {
        console.log("Homepage Reviews Error:", error);
      },
    );

    return () => unsubscribe();
  }, []);

  // PRODUCT PRICE HELPERS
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

  // FEATURED PRODUCTS
  const featuredProducts = products.filter(
    (product) => product.featured === true || product.isFeatured === true,
  );

  // SALE PRODUCTS
  const saleProducts = products.filter(isOnSale);

  // PRODUCT TAGS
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

  // CUSTOMER TESTIMONIALS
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

  // REUSABLE PRODUCT SECTION
  const renderProductSection = (heading, description, productList) => {
    if (productList.length === 0) return null;

    return (
      <section className="home-products-section">
        <div className="home-products-heading">
          <h2>{heading}</h2>
          {description && <p>{description}</p>}
        </div>

        <div className="home-products-grid">
          {productList.map((product) => {
            const originalPrice = getOriginalPrice(product);
            const finalPrice = getFinalPrice(product);
            const discount = getDiscount(product);
            const stock = Number(product.stock);
            const tags = getProductTags(product);
            const soldOut = product.stock !== undefined && stock <= 0;

            return (
              <Link
                to={`/product/${product.id}`}
                className="home-product-card"
                key={product.id}
              >
                <div className="home-product-image">
                  <img
                    src={getProductImage(product)}
                    alt={product.name || product.title || "Product"}
                    onError={(e) => {
                      e.currentTarget.src = "/images/clothing2.jpg";
                    }}
                  />

                  {isOnSale(product) && (
                    <span className="home-product-badge sale-badge">
                      {discount > 0 ? `${discount}% OFF` : "ON SALE"}
                    </span>
                  )}

                  {tags.length > 0 && (
                    <span className="home-product-badge tag-badge">
                      {tags[0]}
                    </span>
                  )}

                  {soldOut && (
                    <span className="home-product-badge soldout-badge">
                      SOLD OUT
                    </span>
                  )}
                </div>

                <div className="home-product-info">
                  <h3>{product.name || product.title}</h3>

                  <div className="home-product-prices">
                    <strong>Rs. {finalPrice.toLocaleString("en-PK")}</strong>

                    {isOnSale(product) && (
                      <del>Rs. {originalPrice.toLocaleString("en-PK")}</del>
                    )}
                  </div>

                  {!soldOut &&
                    product.stock !== undefined &&
                    stock > 0 &&
                    stock <= 5 && (
                      <p className="home-low-stock">
                        Only {stock} left in stock!
                      </p>
                    )}
                </div>
              </Link>
            );
          })}
        </div>

        <div className="home-products-footer">
          <Link to="/new-arrivals" className="hero-btn">
            View All Products
          </Link>
        </div>
      </section>
    );
  };

  return (
    <main>
      {/* SCROLLING ANNOUNCEMENT */}
      <div className="home-announcement">
        <div className="home-announcement-track">
          <span>{content.announcement}</span>
          <span>{content.announcement}</span>
          <span>{content.announcement}</span>
          <span>{content.announcement}</span>
        </div>
      </div>

      {/* HERO */}
      <section className="hero">
        <video autoPlay muted loop playsInline className="hero-video">
          <source src="/videos/hero.mp4" type="video/mp4" />
        </video>

        <div className="hero-content">
          <p>{content.heroSubtitle}</p>
          <h1>{content.heroHeading}</h1>
          <p>{content.heroDescription}</p>

          <Link to="/new-arrivals" className="hero-btn">
            {content.heroButton}
          </Link>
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
          <img src={content.bannerImage} alt="Fashion Collection" />
        </div>

        <div className="banner-content">
          <p>{content.bannerLabel}</p>
          <h2>{content.bannerHeading}</h2>
          <p>{content.bannerDescription}</p>
          <Link to="/new-arrivals">Discover More →</Link>
        </div>
      </section>

      {/* CATEGORIES */}
      <Category categories={categories} />

      {/* FEATURED PRODUCTS */}
      {content.showFeaturedSection &&
        renderProductSection(
          "Featured Products",
          "Our specially selected products for you.",
          featuredProducts,
        )}

      {/* ON SALE */}
      {content.showSaleSection &&
        renderProductSection(
          "On Sale",
          "Explore products with exclusive discounts.",
          saleProducts,
        )}

      {/* SPECIAL TAG SECTIONS */}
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
          <Link to="/new-arrivals" className="hero-btn">
            {content.trendingButton}
          </Link>
        </div>
      </section>

      {/* ALL PRODUCTS */}
      {content.showAllProductsSection &&
        renderProductSection(
          "Explore All Products",
          "Discover our complete collection.",
          products,
        )}

      {/* COUPON PROMOTION */}
      <section
        className="promo-banner"
        style={{
          backgroundImage: `url(${content.promoImage})`,
        }}
      >
        <div className="promo-overlay">
          <p>{content.promoLabel}</p>
          <h2>{content.promoHeading}</h2>
          <p>{content.promoDescription}</p>

          <Link to="/new-arrivals" className="hero-btn">
            {content.promoButton}
          </Link>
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

              <span>{review.city || "Customer"}</span>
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

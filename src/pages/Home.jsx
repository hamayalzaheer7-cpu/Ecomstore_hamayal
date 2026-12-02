function Home() {
  return (
    <main>
      {/* Hero Section */}
      <section className="hero">
        <video className="hero-video" autoPlay muted loop playsInline>
          <source src="/videos/hero-video.mp4" type="video/mp4" />
        </video>

        <div className="hero-content">
          <p>THE NEW SEASON COLLECTION</p>
          <h1>
            Style That <br />
            Speaks For You.
          </h1>
          <a href="#new-arrivals" className="hero-btn">
            SHOP NOW
          </a>
        </div>
      </section>

      {/* Fashion Image Banner */}
      <section className="fashion-banner">
        <img src="/images/center.jpg" alt="New fashion collection" />

        <div className="banner-content">
          <p>DISCOVER YOUR STYLE</p>
          <h2>Made To Make An Impression.</h2>
          <a href="#collections">EXPLORE COLLECTION</a>
        </div>
      </section>

      {/* New Arrivals Section */}
      <section className="new-arrivals" id="new-arrivals">
        <div className="section-heading">
          <p>FRESH FROM ELAN</p>
          <h2>New Arrivals</h2>
          <span>Explore our latest fashion collection.</span>
        </div>

        <div className="product-grid">
          <div className="product-card">
            <div className="product-image">
              <img src="/images/outfit.jpg" alt="Classic Outfit" />
              <span className="product-tag">NEW</span>
            </div>
            <div className="product-info">
              <h3>Classic Outfit</h3>
              <p className="rating">
                ★★★★★ <span>(4.8)</span>
              </p>
              <p className="price">Rs. 3,500</p>
            </div>
          </div>

          <div className="product-card">
            <div className="product-image">
              <img src="/images/bag.jpg" alt="Elegant Handbag" />
            </div>
            <div className="product-info">
              <h3>Elegant Handbag</h3>
              <p className="rating">
                ★★★★☆ <span>(4.5)</span>
              </p>
              <p className="price">Rs. 2,800</p>
            </div>
          </div>

          <div className="product-card">
            <div className="product-image">
              <img src="/images/shoes.jpg" alt="Modern Shoes" />
              <span className="product-tag">TRENDING</span>
            </div>
            <div className="product-info">
              <h3>Modern Shoes</h3>
              <p className="rating">
                ★★★★★ <span>(4.9)</span>
              </p>
              <p className="price">Rs. 4,200</p>
            </div>
          </div>

          <div className="product-card">
            <div className="product-image">
              <img src="/images/watch.jpg" alt="Luxury Watch" />
            </div>
            <div className="product-info">
              <h3>Luxury Watch</h3>
              <p className="rating">
                ★★★★☆ <span>(4.6)</span>
              </p>
              <p className="price">Rs. 3,000</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Home;

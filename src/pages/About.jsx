import { Heart, Sparkles, ShoppingBag } from "lucide-react";

function About() {
  return (
    <main className="about-page">
      <section className="about-heading">
        <p>THE STORY BEHIND ÉLAN</p>
        <h1>
          Fashion is an expression of <span>you.</span>
        </h1>
        <div className="about-line"></div>
      </section>

      <section className="about-story">
        <div className="about-image">
          <img src="/images/jewllery.jpg" alt="ÉLAN Studio Collection" />
        </div>

        <div className="about-content">
          <p className="about-label">OUR STORY</p>
          <h2>More Than Just Fashion</h2>

          <p>
            ÉLAN STUDIO is an online fashion destination created for people who
            love expressing themselves through style. We believe fashion is more
            than clothing — it's a way to show who you are.
          </p>

          <p>
            Our goal is to bring stylish, versatile and beautiful collections
            together in one place, making your shopping experience simple and
            enjoyable.
          </p>

          <span className="about-signature">ÉLAN STUDIO ♡</span>
        </div>
      </section>

      <section className="about-mission">
        <p className="about-label">OUR PURPOSE</p>
        <h2>Style with confidence. Shop with ease.</h2>
        <p>
          To make fashion accessible, inspire confidence and help everyone find
          a style that feels truly their own.
        </p>
      </section>

      <section className="about-values">
        <div className="about-values-heading">
          <p className="about-label">WHY ÉLAN STUDIO</p>
          <h2>What Makes Us Different</h2>
        </div>

        <div className="about-value-grid">
          <div className="about-value-card">
            <Heart />
            <h3>Made With Love</h3>
            <p>We care about every detail of your shopping experience.</p>
          </div>

          <div className="about-value-card">
            <Sparkles />
            <h3>Modern Style</h3>
            <p>Discover fashionable pieces for every mood and occasion.</p>
          </div>

          <div className="about-value-card">
            <ShoppingBag />
            <h3>Easy Shopping</h3>
            <p>Enjoy a simple and convenient online shopping experience.</p>
          </div>
        </div>
      </section>

      <section className="about-bottom">
        <p>YOUR STYLE, YOUR STORY.</p>
        <h2>Discover the ÉLAN experience.</h2>
      </section>
    </main>
  );
}

export default About;

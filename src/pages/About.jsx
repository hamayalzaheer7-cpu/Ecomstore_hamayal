import { Heart, Sparkles, ShoppingBag } from "lucide-react";

function About() {
  return (
    <section className="about-page">
      <div className="about-hero">
        <p>WELCOME TO ÉLAN STUDIO</p>
        <h1>Style That Speaks For You.</h1>
        <span>
          Discover fashion that reflects your personality and makes every moment
          special.
        </span>
      </div>

      <div className="about-story">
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


          
        </div>

        <div className="about-image">
          <img src="/images/jewllery.jpg" alt="ÉLAN Studio Fashion" />
        </div>
      </div>

      <div className="about-mission">
        <p className="about-label">WHAT WE BELIEVE</p>
        <h2>Our Mission</h2>
        <p>
          To make fashion accessible, inspire confidence and help everyone find
          a style that feels truly their own.
        </p>
      </div>

      <div className="about-values">
        <div>
          <Heart />
          <h3>Made With Love</h3>
          <p>We care about every detail of your shopping experience.</p>
        </div>

        <div>
          <Sparkles />
          <h3>Modern Style</h3>
          <p>Discover fashionable pieces for every mood and occasion.</p>
        </div>

        <div>
          <ShoppingBag />
          <h3>Easy Shopping</h3>
          <p>Enjoy a simple and convenient online shopping experience.</p>
        </div>
      </div>
    </section>
  );
}

export default About;

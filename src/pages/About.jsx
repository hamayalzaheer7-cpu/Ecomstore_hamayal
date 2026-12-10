
function About() {
  return (
    <main className="about-page">
      <section className="about-heading">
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
</main>
  );
}

export default About;

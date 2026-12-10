import { useNavigate } from "react-router-dom";

const categories = [
  {
    name: "Clothing",
    image: "/images/clothing3.jpg",
  },
  {
    name: "Bags",
    image: "/images/handbag.jpg",
  },
  {
    name: "Shoes",
    image: "/images/shoe2.jpg",
  },
  {
    name: "Accessories",
    image: "/images/jewllery.jpg",
  },
];

function Category() {
  const navigate = useNavigate();

  return (
    <section className="category-section" id="collections">
      <div className="section-heading">
        <p>EXPLORE OUR COLLECTION</p>
        <h2>Shop By Category</h2>
      </div>

      <div className="category-grid">
        {categories.map((category) => (
          <button
            className="category-card"
            key={category.name}
            onClick={() =>
              navigate(
                `/new-arrivals?category=${encodeURIComponent(category.name)}`,
              )
            }
          >
            <img src={category.image} alt={category.name} />

            <div className="category-overlay">
              <h3>{category.name}</h3>
              <span>Explore Collection →</span>
            </div>
          </button>
        ))}
      </div>

      <button
        className="category-reset"
        onClick={() => navigate("/new-arrivals")}
      >
        View All Products
      </button>
    </section>
  );
}

export default Category;

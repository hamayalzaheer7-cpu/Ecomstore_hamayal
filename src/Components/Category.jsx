const defaultCategories = [
  {
    name: "Clothing",
    image: "/images/clothing.jpg",
  },
  {
    name: "Bags",
    image: "/images/bags.jpg",
  },
  {
    name: "Shoes",
    image: "/images/shoes.jpg",
  },
  {
    name: "Accessories",
    image: "/images/jewllery.jpg",
  },
];

function Category({ selectedCategory, setSelectedCategory, categories }) {
  const categoryList = categories || defaultCategories;

  return (
    <section className="category-section" id="collections">
      <div className="section-heading">
        <p>EXPLORE OUR COLLECTION</p>
        <h2>Shop By Category</h2>
      </div>

      <div className="category-grid">
        {categoryList.map((category) => (
          <button
            className={`category-card ${
              selectedCategory === category.name ? "selected" : ""
            }`}
            key={category.name}
            onClick={() => setSelectedCategory(category.name)}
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
        onClick={() => setSelectedCategory("All")}
      >
        View All Products
      </button>
    </section>
  );
}

export default Category;

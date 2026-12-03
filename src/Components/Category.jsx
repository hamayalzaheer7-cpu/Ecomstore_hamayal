function Category({ selectedCategory, onSelectCategory }) {
  const categories = [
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
      image: "/images/shoess.jpg",
    },
    {
      name: "Accessories",
      image: "/images/jewllery.jpg",
    },
  ];

  return (
    <section className="categories" id="collections">
      <div className="section-heading">
        <p>EXPLORE ELAN</p>
        <h2>Shop By Category</h2>
        <span>Choose your favourite category.</span>
      </div>

      <div className="category-grid">
        {categories.map((category) => (
          <button
            className={`category-card ${
              selectedCategory === category.name ? "selected" : ""
            }`}
            key={category.name}
            onClick={() => onSelectCategory(category.name)}
          >
            <img src={category.image} alt={category.name} />

            <div className="category-overlay">
              <h3>{category.name}</h3>
              <span>EXPLORE NOW →</span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

export default Category;

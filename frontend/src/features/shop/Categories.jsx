import './Categories.css'

export default function Categories({ selectedCategory, onCategoryChange }) {
  const categories = [
    { id: 'all', name: 'All Products' },
    { id: 'electronics', name: 'Electronics' },
    { id: 'accessories', name: 'Accessories' },
    { id: 'home', name: 'Home' },
  ]

  return (
    <div className="categories-container">
      <div className="categories-header">
        <h3 className="categories-title">Filter by Category</h3>
      </div>
      <div className="categories-list">
        {categories.map(category => (
          <button
            key={category.id}
            className={`category-button ${selectedCategory === category.id ? 'active' : ''}`}
            onClick={() => onCategoryChange(category.id)}
          >
            <span className="category-name">{category.name}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

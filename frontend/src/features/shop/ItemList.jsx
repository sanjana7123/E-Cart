import { useEffect , useState } from 'react'
import ItemCard  from './ItemCard'
import Banner from './Banner'
import Categories from './Categories'
import { getItems } from '@/services/api'
import './ItemList.css'

export default function ItemList({ onAddToCart }) {
  const [items, setItems] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('all')

  useEffect(() => {
    getItems().then(res => setItems(res.data))
  }, [])

  const filteredItems = selectedCategory === 'all' 
    ? items 
    : items.filter(item => item.category?.toLowerCase() === selectedCategory.toLowerCase())

  return (
    <>
      <Banner />
      <div className="item-list-container">
        <Categories 
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
        />
        <h2 className="section-title">Featured Products</h2>
        <div className="item-list">
          {filteredItems.length > 0 ? (
            filteredItems.map(item => (
              <ItemCard 
                key={item.id || `item-${item.name}-${Math.random().toString(36).substr(2, 9)}`}
                item={item} 
                onAddToCart={onAddToCart} 
              />
            ))
          ) : (
            <p className="no-products">No products found in this category.</p>
          )}
        </div>
      </div>
    </>
  )
}
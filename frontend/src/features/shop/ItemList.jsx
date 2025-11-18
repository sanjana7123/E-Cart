import { useEffect , useState } from 'react'
import ItemCard  from './ItemCard'
import { getItems } from '@/services/api'
import './ItemList.css'

export default function ItemList({ onAddToCart }) {
  const [items, setItems] = useState([])

  useEffect(() => {
    getItems().then(res => setItems(res.data))
  }, [])

  return (
    <div className="item-list-container">
      <h2 className="section-title">Featured Products</h2>
      <div className="item-list">
        {items.map(item => (
          <ItemCard 
            key={item.id || `item-${item.name}-${Math.random().toString(36).substr(2, 9)}`}
            item={item} 
            onAddToCart={onAddToCart} 
          />
        ))}
      </div>
    </div>
  )
}
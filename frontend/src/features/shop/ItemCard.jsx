import { useState } from 'react'
import './ItemCard.css'

export default function ItemCard({ item, onAddToCart }) {
  const [isAdding, setIsAdding] = useState(false)
  const [imageError, setImageError] = useState(false)
  const [imageLoading, setImageLoading] = useState(true)

  const handleAddToCart = () => {
    setIsAdding(true)
    onAddToCart({
      ...item,
      id: item.id || `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    })
    setTimeout(() => setIsAdding(false), 500)
  }

  const handleImageError = () => {
    setImageError(true)
    setImageLoading(false)
  }

  const handleImageLoad = () => {
    setImageLoading(false)
    setImageError(false)
  }

  const formatPrice = (price) => {
    if (typeof price !== 'number') price = parseFloat(price) || 0
    return price.toLocaleString('en-IN')
  }

  return (
    <div className="item-card">
      <div className="item-image">
        {!imageError && item.image_url ? (
          <>
            {imageLoading && <div className="image-loading"><span>Loading...</span></div>}
            <img
              src={
                item.image_url.startsWith('http') ? item.image_url :
                item.image_url.startsWith('data:image') ? item.image_url :
                `data:image/jpeg;base64,${item.image_url}`
              }
              alt={item.name}
              onError={handleImageError}
              onLoad={handleImageLoad}
              style={{ display: imageLoading ? 'none' : 'block' }}
            />
          </>
        ) : (
          <div className="image-placeholder">
            <span>No Image</span>
            <small>{item.image_url ? 'Invalid' : 'Missing'}</small>
          </div>
        )}
      </div>
      <div className="item-details">
        <h3 className="item-name">{item.name || 'Unnamed Product'}</h3>
        <p className="item-description">{item.description || 'No description available'}</p>
        <div className="item-footer">
          <p className="price">₹{formatPrice(item.price)}</p>
          <button 
            className={`add-to-cart-btn ${isAdding ? 'adding' : ''}`}
            onClick={handleAddToCart}
            disabled={isAdding}
          >
            {isAdding ? 'Added!' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  )
}
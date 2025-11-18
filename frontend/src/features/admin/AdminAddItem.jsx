import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts'
import { addItem, getItems } from '@/services/api'
import './AdminAddItem.css'

export default function AdminAddItem({ onAdded }) {
  const { user } = useAuth()
  const [item, setItem] = useState({
    name: '', price: '', image_url: '', description: ''
  })
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [myProducts, setMyProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user?.id) {
      loadMyProducts()
    }
  }, [user])

  const loadMyProducts = async () => {
    try {
      setLoading(true)
      const response = await getItems(`?user_id=${user.id}`)
      setMyProducts(response.data || [])
    } catch (err) {
      console.error('Failed to load products:', err)
    } finally {
      setLoading(false)
    }
  }

  // Validation rules
  const validateField = (name, value) => {
    switch (name) {
      case 'name':
        if (!value.trim()) return 'Product name is required'
        if (value.length > 50) return 'Product name should not exceed 50 characters'
        return ''
      
      case 'price':
        if (!value.trim()) return 'Price is required'
        const price = parseFloat(value)
        if (isNaN(price)) return 'Please enter a valid price'
        if (price < 1) return 'Price should be at least ₹1'
        if (price > 10000) return 'Price should not exceed ₹10,000'
        return ''
      
      case 'image_url':
        if (!value.trim()) return 'Image URL is required'
        if (!value.startsWith('http')) return 'Please enter a valid URL starting with http'
        return ''
      
      case 'description':
        if (value.length > 200) return 'Description should not exceed 200 characters'
        return ''
      
      default:
        return ''
    }
  }

  const validateForm = () => {
    const newErrors = {
      name: validateField('name', item.name),
      price: validateField('price', item.price),
      image_url: validateField('image_url', item.image_url),
      description: validateField('description', item.description)
    }
    
    setErrors(newErrors)
    return !Object.values(newErrors).some(error => error !== '')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    if (!user?.id) {
      alert('Please login to add products')
      return
    }

    setIsSubmitting(true)
    try {
      await addItem({ 
        ...item, 
        price: parseFloat(item.price),
        owner_id: user.id
      })
      setItem({ name: '', price: '', image_url: '', description: '' })
      setErrors({})
      loadMyProducts() // Reload products after adding
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add item')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleChange = (field, value) => {
    setItem(prev => ({ ...prev, [field]: value }))
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  return (
    <div className="admin-panel">
      <h2 className="section-title">My Products Dashboard</h2>
      
      {/* My Products List */}
      <div className="my-products-section">
        <h3>Your Products ({myProducts.length})</h3>
        {loading ? (
          <p>Loading your products...</p>
        ) : myProducts.length === 0 ? (
          <p className="no-products">You haven't added any products yet. Add your first product below!</p>
        ) : (
          <div className="products-grid">
            {myProducts.map(product => (
              <div key={product._id || product.id} className="product-card">
                <img src={product.image_url} alt={product.name} />
                <div className="product-info">
                  <h4>{product.name}</h4>
                  <p className="product-price">₹{product.price?.toLocaleString('en-IN')}</p>
                  {product.description && (
                    <p className="product-description">{product.description}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Product Form */}
      <div className="add-product-section">
        <h3>Add New Product</h3>
        <form onSubmit={handleSubmit} className="admin-form">
        <div className="form-group">
          <label htmlFor="name">Product Name *</label>
          <input 
            id="name"
            placeholder="Enter product name (max 50 characters)" 
            value={item.name} 
            onChange={e => handleChange('name', e.target.value)} 
          />
          {errors.name && (
            <div className="error-message">{errors.name}</div>
          )}
        </div>
        
        <div className="form-group">
          <label htmlFor="price">Price (₹) *</label>
          <input 
            id="price"
            placeholder="Enter price (₹1 - ₹10,000)" 
            type="number" 
            step="0.01" 
            value={item.price} 
            onChange={e => handleChange('price', e.target.value)} 
          />
          {errors.price && (
            <div className="error-message">{errors.price}</div>
          )}
        </div>
        
        <div className="form-group">
          <label htmlFor="image_url">Image URL *</label>
          <input 
            id="image_url"
            placeholder="Enter image URL (must start with http)" 
            value={item.image_url} 
            onChange={e => handleChange('image_url', e.target.value)} 
          />
          {errors.image_url && (
            <div className="error-message">{errors.image_url}</div>
          )}
        </div>
        
        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea 
            id="description"
            placeholder="Enter product description (max 200 characters)" 
            value={item.description} 
            onChange={e => handleChange('description', e.target.value)} 
            rows="3"
          />
          <div className="char-count">
            {item.description.length}/200 characters
          </div>
          {errors.description && (
            <div className="error-message">{errors.description}</div>
          )}
        </div>
        
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Adding...' : 'Add Product'}
        </button>
      </form>
      </div>
    </div>
  )
}
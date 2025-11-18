import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts'
import { AuthModal } from '@/features/Auth'
import { getUserOrders } from '@/services/api'
import CartItem from './CartItem'
import './Cart.css'

export default function Cart({ 
  cart, 
  updateCartItem, 
  removeFromCart, 
  total, 
  onOrderSuccess, 
  onOrderError,
  onNavigateToCheckout // ✅ ADD THIS PROP
}) {
  const { isAuthenticated, user } = useAuth()
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [orderHistory, setOrderHistory] = useState([])
  const [loadingOrders, setLoadingOrders] = useState(false)
  const [showOrderHistory, setShowOrderHistory] = useState(false)

  // Check if user can see order history (both customers and entrepreneurs)
  const canViewOrderHistory = isAuthenticated && user?.id && (user?.role === 'customer' || user?.role === 'entrepreneur')

  useEffect(() => {
    if (isAuthenticated && user?.id && (user?.role === 'customer' || user?.role === 'entrepreneur')) {
      loadOrderHistory()
      // Auto-show order history when cart is empty
      if (cart.length === 0) {
        setShowOrderHistory(true)
      }
    }
  }, [isAuthenticated, user?.id, user?.role, cart.length])
  
  // Also reload when component mounts (for when navigating to cart after order)
  useEffect(() => {
    if (isAuthenticated && user?.id && (user?.role === 'customer' || user?.role === 'entrepreneur')) {
      // Small delay to ensure order is saved in database
      const timer = setTimeout(() => {
        loadOrderHistory()
      }, 1000)
      return () => clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Run once on mount

  const loadOrderHistory = async () => {
    if (!user?.id) return
    try {
      setLoadingOrders(true)
      const response = await getUserOrders(user.id)
      console.log('Order history loaded:', response.data)
      setOrderHistory(response.data || [])
    } catch (err) {
      console.error('Failed to load order history:', err)
      setOrderHistory([])
    } finally {
      setLoadingOrders(false)
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-IN', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })
  }

  const toggleSelectItem = (id) => {
    const item = cart.find(i => i.id === id)
    if (item) updateCartItem(id, { selected: !item.selected })
  }

  const updateQuantity = (id, qty) => {
    if (qty < 1) return
    updateCartItem(id, { quantity: qty })
  }

  const handleProceedToCheckout = () => {
    if (!isAuthenticated) {
      setShowAuthModal(true)
    } else {
      // ✅ SIMPLE NAVIGATION - CALL PARENT FUNCTION
      onNavigateToCheckout()
    }
  }

  const handleAuthSuccess = () => {
    setShowAuthModal(false)
    // ✅ After login, navigate to checkout
    onNavigateToCheckout()
  }


  const selectedItems = cart.filter(item => item.selected)
  const selectedTotal = selectedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)

  if (cart.length === 0) {
    return (
      <div className="cart-container">
        <div className="cart-header">
          <h2 className="section-title">Your Shopping Cart</h2>
          {canViewOrderHistory && orderHistory.length > 0 && (
            <button 
              className="order-history-btn"
              onClick={() => setShowOrderHistory(!showOrderHistory)}
            >
              {showOrderHistory ? 'Hide' : 'Show'} Order History
            </button>
          )}
        </div>
        
        {showOrderHistory && canViewOrderHistory && (
          <div className="order-history-section">
            <h3>Your Previous Orders</h3>
            {loadingOrders ? (
              <p>Loading orders...</p>
            ) : orderHistory.length === 0 ? (
              <p className="no-orders">You haven't placed any orders yet.</p>
            ) : (
              <div className="orders-list">
                {orderHistory.map(order => (
                  <div key={order._id || order.id} className="order-card">
                    <div className="order-header">
                      <div>
                        <strong>Order #{order._id?.slice(-6) || order.id}</strong>
                        <span className={`order-status ${order.status}`}>
                          {order.status || 'pending'}
                        </span>
                      </div>
                      <div className="order-date">
                        Ordered: {formatDate(order.timestamp)}
                      </div>
                    </div>
                  <div className="order-items-grid">
                    {order.items?.map((item, idx) => (
                      <div key={idx} className="order-item-card">
                        <div className="order-item-image">
                          {item.image_url ? (
                            <img 
                              src={item.image_url} 
                              alt={item.name}
                              onError={(e) => {
                                e.target.style.display = 'none'
                                e.target.nextSibling.style.display = 'flex'
                              }}
                            />
                          ) : null}
                          <div className="order-item-image-placeholder" style={{ display: item.image_url ? 'none' : 'flex' }}>
                            <span>No Image</span>
                          </div>
                        </div>
                        <div className="order-item-info">
                          <h4>{item.name}</h4>
                          <p className="order-item-quantity">Quantity: {item.quantity}</p>
                          <p className="order-item-price">₹{item.price?.toLocaleString('en-IN')} each</p>
                          <p className="order-item-total">Subtotal: ₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                    <div className="order-footer">
                      <div className="order-total">
                        Total: ₹{order.total?.toLocaleString('en-IN')}
                      </div>
                      {order.expected_delivery_date && (
                        <div className="delivery-date">
                          📦 Expected Delivery: {formatDate(order.expected_delivery_date)}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="empty-cart">
          <p>Your cart is empty</p>
          <p>Add some products to get started!</p>
        </div>
      </div>
    )
  }

  return (
    <div className="cart-container">
      <div className="cart-header">
        <h2 className="section-title">Your Shopping Cart</h2>
        {canViewOrderHistory && orderHistory.length > 0 && (
          <button 
            className="order-history-btn"
            onClick={() => setShowOrderHistory(!showOrderHistory)}
          >
            {showOrderHistory ? 'Hide' : 'Show'} Order History
          </button>
        )}
      </div>

      {showOrderHistory && canViewOrderHistory && (
        <div className="order-history-section">
          <h3>Your Previous Orders</h3>
          {loadingOrders ? (
            <p>Loading orders...</p>
          ) : orderHistory.length === 0 ? (
            <p className="no-orders">You haven't placed any orders yet.</p>
          ) : (
            <div className="orders-list">
              {orderHistory.map(order => (
                <div key={order._id || order.id} className="order-card">
                  <div className="order-header">
                    <div>
                      <strong>Order #{order._id?.slice(-6) || order.id}</strong>
                      <span className={`order-status ${order.status}`}>
                        {order.status || 'pending'}
                      </span>
                    </div>
                    <div className="order-date">
                      Ordered: {formatDate(order.timestamp)}
                    </div>
                  </div>
                  <div className="order-items-grid">
                    {order.items?.map((item, idx) => (
                      <div key={idx} className="order-item-card">
                        <div className="order-item-image">
                          {item.image_url ? (
                            <img 
                              src={item.image_url} 
                              alt={item.name}
                              onError={(e) => {
                                e.target.style.display = 'none'
                                e.target.nextSibling.style.display = 'flex'
                              }}
                            />
                          ) : null}
                          <div className="order-item-image-placeholder" style={{ display: item.image_url ? 'none' : 'flex' }}>
                            <span>No Image</span>
                          </div>
                        </div>
                        <div className="order-item-info">
                          <h4>{item.name}</h4>
                          <p className="order-item-quantity">Quantity: {item.quantity}</p>
                          <p className="order-item-price">₹{item.price?.toLocaleString('en-IN')} each</p>
                          <p className="order-item-total">Subtotal: ₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="order-footer">
                    <div className="order-total">
                      Total: ₹{order.total?.toLocaleString('en-IN')}
                    </div>
                    {order.expected_delivery_date && (
                      <div className="delivery-date">
                        📦 Expected Delivery: {formatDate(order.expected_delivery_date)}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      
      {/* Selection Info */}
      {cart.length > 0 && (
        <div className="selection-info">
          <p>
            {selectedItems.length} of {cart.length} items selected
            {selectedItems.length > 0 && (
              <span className="selected-total">
                • Selected Total: ₹{selectedTotal.toLocaleString('en-IN')}
              </span>
            )}
          </p>
        </div>
      )}

      <div className="cart-items">
        {cart.map(item => (
          <CartItem
            key={item.id}
            item={item}
            onToggle={toggleSelectItem}
            onUpdateQty={updateQuantity}
            onRemove={removeFromCart}
          />
        ))}
      </div>

      {/* Checkout Section */}
      {selectedItems.length > 0 && (
        <div className="cart-summary">
          <div className="summary-details">
            <div className="selected-count">
              {selectedItems.length} item{selectedItems.length !== 1 ? 's' : ''} selected
            </div>
            <div className="cart-total">
              <h3>Total: ₹{selectedTotal.toLocaleString('en-IN')}</h3>
            </div>
          </div>
          <button 
            className="checkout-btn"
            onClick={handleProceedToCheckout}
          >
            {isAuthenticated ? 'Proceed to Checkout' : 'Login to Checkout'}
          </button>
        </div>
      )}

      {/* ✅ AUTH MODAL ONLY */}
      <AuthModal 
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={handleAuthSuccess}
      />
    </div>
  )
}
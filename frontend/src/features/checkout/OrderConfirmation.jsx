import { useState } from 'react'
import { useAuth } from '@/contexts'
import { createOrder } from '@/services/api'
import './OrderConfirmation.css'

export default function OrderConfirmation({ 
  cart, 
  onSuccess, 
  onError, 
  onCancel 
}) {
  const { user } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('cod')

  // Function to format user's full name
  const getUserFullName = () => {
    if (!user) return 'Not available'
    
    const { firstName, middleName, lastName } = user
    let fullName = firstName || ''
    
    if (middleName) {
      fullName += ` ${middleName}`
    }
    
    if (lastName) {
      fullName += ` ${lastName}`
    }
    
    return fullName.trim() || 'Not available'
  }

  const handleConfirmOrder = async () => {
    if (!deliveryAddress.trim()) {
      onError('Please enter delivery address')
      return
    }

    setIsSubmitting(true)

    try {
      const orderData = {
        customer_name: getUserFullName(),
        phone: user?.phone || '',
        email: user?.email || '',
        address: deliveryAddress,
        items: cart.map(item => ({
          item_id: item.id || item.name,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image_url: item.image_url
        })),
        total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        payment_method: paymentMethod,
        user_id: user?.id  // Add user_id to order
      }

      const response = await createOrder(orderData)
      console.log('✅ Order created successfully:', response.data)
      
      onSuccess()
    } catch (err) {
      console.error('❌ Order creation failed:', err)
      const errorMessage = err.response?.data?.error || 'Order failed. Please try again.'
      onError(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)

  return (
    <div className="order-confirmation-page">
      <div className="confirmation-container">
        <div className="confirmation-header">
          <h1>Confirm Your Order</h1>
          <p>Review your order details before placing</p>
        </div>

        <div className="confirmation-content">
          <div className="content-grid">
            {/* Order Summary */}
            <div className="order-summary-section">
              <h2>Order Summary</h2>
              <div className="items-list">
                {cart.map(item => (
                  <div key={item.id} className="order-item">
                    <img src={item.image_url} alt={item.name} />
                    <div className="item-details">
                      <h4>{item.name}</h4>
                      <p>₹{item.price.toLocaleString('en-IN')} × {item.quantity}</p>
                    </div>
                    <div className="item-total">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Customer & Delivery Details */}
            <div className="details-section">
              <div className="customer-details">
                <h2>Your Details</h2>
                <div className="detail-card">
                  <div className="detail-row">
                    <span>Name:</span>
                    <span>{getUserFullName()}</span>
                  </div>
                  <div className="detail-row">
                    <span>Email:</span>
                    <span>{user?.email || 'Not available'}</span>
                  </div>
                  <div className="detail-row">
                    <span>Phone:</span>
                    <span>{user?.phone || 'Not available'}</span>
                  </div>
                </div>
              </div>

              <div className="delivery-address">
                <h2>Delivery Address</h2>
                <div className="address-card">
                  <textarea
                    placeholder="Enter your complete delivery address with landmark, city, and PIN code"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    rows="4"
                    disabled={isSubmitting}
                  />
                  <p className="address-note">
                    We'll deliver your order to this address
                  </p>
                </div>
              </div>

              <div className="payment-method">
                <h2>Payment Method</h2>
                <div className="payment-card">
                  <div className="payment-options">
                    <label className="payment-option">
                      <input
                        type="radio"
                        value="cod"
                        checked={paymentMethod === 'cod'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        disabled={isSubmitting}
                      />
                      <span>Cash on Delivery</span>
                    </label>
                    <label className="payment-option">
                      <input
                        type="radio"
                        value="upi"
                        checked={paymentMethod === 'upi'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        disabled={isSubmitting}
                      />
                      <span>UPI Payment</span>
                    </label>
                    <label className="payment-option">
                      <input
                        type="radio"
                        value="card"
                        checked={paymentMethod === 'card'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        disabled={isSubmitting}
                      />
                      <span>Credit/Debit Card</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Order Total */}
          <div className="order-total-section">
            <div className="total-card">
              <h2>Order Total</h2>
              <div className="total-row">
                <span>Items Total:</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
              <div className="total-row">
                <span>Delivery Charge:</span>
                <span>₹0</span>
              </div>
              <div className="total-row final-total">
                <span>Total Amount:</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="confirmation-actions">
          <button 
            className="cancel-btn"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Back to Cart
          </button>
          <button 
            className="confirm-btn"
            onClick={handleConfirmOrder}
            disabled={isSubmitting || !deliveryAddress.trim()}
          >
            {isSubmitting ? 'Placing Order...' : 'Confirm & Place Order'}
          </button>
        </div>
      </div>
    </div>
  )
}
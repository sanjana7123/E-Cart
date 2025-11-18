import { useState } from 'react'
import { AuthProvider, useAuth } from '@/contexts'
import { Header, Footer } from '@/components/Layout'
import { ItemList } from '@/features/shop'
import { Cart } from '@/features/cart'
import { OrderConfirmation } from '@/features/checkout'
import { Confirmation } from '@/features/confirmation'
import { AdminAddItem } from '@/features/admin'
import { useCart } from '@/hooks/useCart'
import { useItems } from '@/hooks/useItems'
import '@/styles/main.css'

function AppContent() {
  const { cart, addToCart, updateCartItem, removeFromCart, clearCart } = useCart()
  const { items } = useItems()
  const { isAuthenticated } = useAuth()
  const [currentPage, setCurrentPage] = useState('home')
  const [confirmation, setConfirmation] = useState(null)
  const [cartKey, setCartKey] = useState(0)

  const selectedCartItems = cart.filter(item => item.selected)
  const cartTotal = selectedCartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)

  const handleOrderSuccess = () => {
    clearCart()
    setConfirmation({ success: true })
    // After showing confirmation, user can navigate to cart to see order history
  }

  const handleOrderError = (msg) => {
    setConfirmation({ success: false, error: msg })
  }

  const reset = () => {
    setConfirmation(null)
    setCurrentPage('cart') // Go to cart to see order history after confirmation
    setCartKey(prev => prev + 1) // Force Cart component to reload order history
  }

  return (
    <div className="app">
      <Header 
        cartItemsCount={cart.reduce((sum, i) => sum + i.quantity, 0)}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
      />

      <main className="main-content">
        {confirmation ? (
          <Confirmation 
            success={confirmation.success} 
            error={confirmation.error} 
            onReset={reset} 
          />
        ) : (
          <>
            {currentPage === 'home' && <ItemList items={items} onAddToCart={addToCart} />}
            
            {currentPage === 'cart' && (
              <div className="cart-page">
                <Cart 
                  key={`cart-${cartKey}`} // Force re-render when navigating to cart to reload order history
                  cart={cart} 
                  updateCartItem={updateCartItem}
                  removeFromCart={removeFromCart}
                  total={cartTotal}
                  onOrderSuccess={handleOrderSuccess}
                  onOrderError={handleOrderError}
                  onNavigateToCheckout={() => setCurrentPage('checkout')} // ✅ ADD THIS
                />
              </div>
            )}
            
            {/* ✅ ORDER CONFIRMATION AS SEPARATE PAGE */}
            {currentPage === 'checkout' && isAuthenticated && (
              <OrderConfirmation 
                cart={selectedCartItems}
                onSuccess={handleOrderSuccess}
                onError={handleOrderError}
                onCancel={() => setCurrentPage('cart')}
              />
            )}
            
            {currentPage === 'admin' && (
              <AdminAddItem onAdded={() => {
                window.location.reload()
                setCurrentPage('home')
              }} />
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
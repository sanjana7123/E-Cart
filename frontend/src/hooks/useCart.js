import { useState } from 'react'

export function useCart() {
  const [cart, setCart] = useState([])

  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id)
      if (existing) {
        return prev.map(i => 
          i.id === item.id 
            ? { ...i, quantity: i.quantity + 1 }
            : i
        )
      }
      return [...prev, { ...item, quantity: 1, selected: true }]
    })
  }

  const updateCartItem = (id, updates) => {
    setCart(prev => prev.map(item => 
      item.id === id ? { ...item, ...updates } : item
    ))
  }

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(item => item.id !== id))
  }

  // ✅ Add this clearCart function
  const clearCart = () => {
    setCart([])
  }

  return { 
    cart, 
    addToCart, 
    updateCartItem, 
    removeFromCart, 
    clearCart // ✅ Make sure to return it
  }
}
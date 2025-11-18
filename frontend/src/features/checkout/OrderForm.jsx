// // features/checkout/OrderForm.js
// import { useState } from 'react'
// import { createOrder } from '@/services/api'
// import './OrderForm.css'

// export default function OrderForm({ cart, onSuccess, onError }) {
//   const [form, setForm] = useState({
//     customer_name: '',
//     phone: '',
//     address: ''
//   })
//   const [errors, setErrors] = useState({})
//   const [isSubmitting, setIsSubmitting] = useState(false)

//   // Phone validation function - STRICT 10 DIGITS ONLY
//   const validatePhone = (phone) => {
//     // Remove all non-digit characters
//     const cleanedPhone = phone.replace(/\D/g, '')
    
//     // Check if it's exactly 10 digits
//     if (cleanedPhone.length !== 10) {
//       return 'Phone number must be exactly 10 digits'
//     }
    
//     // Check if it contains only numbers
//     if (!/^\d+$/.test(cleanedPhone)) {
//       return 'Phone number should contain only numbers'
//     }
    
//     return ''
//   }

//   // Simple validation function
//   const validateForm = () => {
//     const newErrors = {}
    
//     if (!form.customer_name.trim()) {
//       newErrors.customer_name = 'Full name is required'
//     }
    
//     if (!form.phone.trim()) {
//       newErrors.phone = 'Phone number is required'
//     } else {
//       const phoneError = validatePhone(form.phone)
//       if (phoneError) {
//         newErrors.phone = phoneError
//       }
//     }
    
//     if (!form.address.trim()) {
//       newErrors.address = 'Delivery address is required'
//     }

//     setErrors(newErrors)
//     return Object.keys(newErrors).length === 0
//   }

//   const handleSubmit = async (e) => {
//     e.preventDefault()
    
//     // Validate form before submission
//     if (!validateForm()) {
//       return
//     }

//     if (cart.length === 0) {
//       onError('Cart is empty')
//       return
//     }

//     setIsSubmitting(true)

//     const total = cart.reduce((s, it) => s + (it.price * it.quantity), 0)
//     const items = cart.map(it => ({
//       item_id: it.id || it.name,
//       name: it.name,
//       price: it.price,
//       quantity: it.quantity,
//       image_url: it.image_url
//     }))

//     // Clean phone number before sending to backend
//     const cleanedPhone = form.phone.replace(/\D/g, '')
//     const order = { ...form, phone: cleanedPhone, items, total }

//     console.log('🛒 Submitting order:', order)

//     try {
//       const response = await createOrder(order)
//       console.log('✅ Order created successfully:', response.data)
//       onSuccess()
//     } catch (err) {
//       console.error('❌ Order submission failed:', err)
//       const errorMessage = err.response?.data?.error || 'Order failed. Please try again.'
//       onError(errorMessage)
//     } finally {
//       setIsSubmitting(false)
//     }
//   }

//   // Handle phone input - auto-format and restrict to 10 digits
//   const handlePhoneChange = (value) => {
//     // Remove all non-digit characters
//     let cleaned = value.replace(/\D/g, '')
    
//     // Limit to exactly 10 digits
//     if (cleaned.length > 10) {
//       cleaned = cleaned.slice(0, 10)
//     }
    
//     setForm(prev => ({ ...prev, phone: cleaned }))
    
//     // Clear error when user starts typing
//     if (errors.phone) {
//       setErrors(prev => ({ ...prev, phone: '' }))
//     }
//   }

//   const handleChange = (field, value) => {
//     if (field === 'phone') {
//       handlePhoneChange(value)
//     } else {
//       setForm(prev => ({ ...prev, [field]: value }))
//       // Clear error when user starts typing
//       if (errors[field]) {
//         setErrors(prev => ({ ...prev, [field]: '' }))
//       }
//     }
//   }

//   return (
//     <form onSubmit={handleSubmit} className="order-form">
//       <h2>Checkout</h2>
      
//       <div className="form-group">
//         <label htmlFor="customer_name">Full Name *</label>
//         <input
//           id="customer_name"
//           placeholder="Enter your full name"
//           required
//           value={form.customer_name}
//           onChange={e => handleChange('customer_name', e.target.value)}
//           disabled={isSubmitting}
//         />
//         {errors.customer_name && (
//           <div style={{ color: 'red', fontSize: '14px', marginTop: '5px' }}>
//             {errors.customer_name}
//           </div>
//         )}
//       </div>

//       <div className="form-group">
//         <label htmlFor="phone">Phone Number *</label>
//         <input
//           id="phone"
//           placeholder="Enter 10-digit phone number"
//           required
//           value={form.phone}
//           onChange={e => handleChange('phone', e.target.value)}
//           disabled={isSubmitting}
//           type="tel"
//           maxLength="10" // HTML attribute to limit input
//         />
//         <div style={{ fontSize: '12px', color: '#666', marginTop: '2px' }}>
//           {form.phone.length}/10 digits
//         </div>
//         {errors.phone && (
//           <div style={{ color: 'red', fontSize: '14px', marginTop: '5px' }}>
//             {errors.phone}
//           </div>
//         )}
//         {!errors.phone && form.phone.length === 10 && (
//           <div style={{ color: 'green', fontSize: '12px', marginTop: '5px' }}>
//              Valid 10-digit phone number
//           </div>
//         )}
//       </div>

//       <div className="form-group">
//         <label htmlFor="address">Delivery Address *</label>
//         <textarea
//           id="address"
//           placeholder="Enter your complete delivery address"
//           required
//           rows="4"
//           value={form.address}
//           onChange={e => handleChange('address', e.target.value)}
//           disabled={isSubmitting}
//         />
//         {errors.address && (
//           <div style={{ color: 'red', fontSize: '14px', marginTop: '5px' }}>
//             {errors.address}
//           </div>
//         )}
//       </div>

//       <button 
//         type="submit" 
//         className="submit-order-btn"
//         disabled={isSubmitting || cart.length === 0}
//       >
//         {isSubmitting ? 'Placing Order...' : `Place Order (${cart.length} items)`}
//       </button>
//     </form>
//   )
// }
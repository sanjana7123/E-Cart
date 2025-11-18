import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL
})

export const getItems = (params = '') => api.get(`/items${params}`)
export const addItem = (item) => api.post('/items', item)
export const createOrder = (order) => api.post('/orders', order)
export const registerUser = (userData) => api.post('/auth/register', userData)
export const loginUser = (credentials) => api.post('/auth/login', credentials)
export const getUser = (userId) => api.get(`/auth/user/${userId}`)
export const verifySecurityAnswers = (email, answers) => 
  api.post('/auth/verify-security-answers', { email, answers })

// New email verification and password reset APIs
export const sendOtp = (email, purpose = 'registration') => 
  api.post('/auth/send-otp', { email, purpose })

export const verifyOtp = (email, otp, purpose = 'registration') => 
  api.post('/auth/verify-otp', { email, otp, purpose })

export const forgotPassword = (email) => 
  api.post('/auth/forgot-password', { email })

export const resetPassword = (email, newPassword, otp) => 
  api.post('/auth/reset-password', { email, newPassword, otp })

export const checkEmailVerified = (email) => 
  api.post('/auth/check-email-verified', { email })

export const getUserOrders = (userId) => api.get(`/orders/user/${userId}`)
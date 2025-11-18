import { useState } from 'react'
import { useAuth } from '@/contexts'
import { 
  loginUser, 
  registerUser, 
  sendOtp, 
  verifyOtp, 
  forgotPassword, 
  resetPassword,
  checkEmailVerified 
} from '@/services/api'
import './AuthModal.css'

export default function AuthModal({ isOpen, onClose, onSuccess }) {
  const [isLogin, setIsLogin] = useState(true)
  const [form, setForm] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'customer',
    securityQuestion1: '',
    securityAnswer1: '',
    securityQuestion2: '',
    securityAnswer2: '',
    securityQuestion3: '',
    securityAnswer3: ''
  })
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  // Email verification states
  const [emailVerified, setEmailVerified] = useState(false)
  const [showOtpInput, setShowOtpInput] = useState(false)
  const [otp, setOtp] = useState('')
  const [isSendingOtp, setIsSendingOtp] = useState(false)
  
  // Forgot password states
  const [showForgotPassword, setShowForgotPassword] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [resetOtp, setResetOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [resetStep, setResetStep] = useState(1) // 1: email, 2: OTP, 3: new password

  const { login } = useAuth()

  // Security questions options
  const securityQuestions = [
    "What was the name of your first pet?",
    "What city were you born in?",
    "What is your mother's maiden name?",
    "What was your high school mascot?",
    "What is your favorite book?",
    "What was the name of your elementary school?",
    "What is your favorite movie?",
    "What street did you grow up on?",
    "What is your favorite food?",
    "What is your dream job?"
  ]

  // Reset form when switching between login/register
  const switchMode = () => {
    setIsLogin(!isLogin)
    setForm({
      firstName: '',
      middleName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      role: 'customer',
      securityQuestion1: '',
      securityAnswer1: '',
      securityQuestion2: '',
      securityAnswer2: '',
      securityQuestion3: '',
      securityAnswer3: ''
    })
    setErrors({})
    setEmailVerified(false)
    setShowOtpInput(false)
    setOtp('')
    setShowForgotPassword(false)
    setResetStep(1)
  }

  // Handle email verification for registration
  const handleSendOtp = async () => {
    if (!form.email) {
      setErrors({ email: 'Email is required' })
      return
    }

    if (!/\S+@\S+\.\S+/.test(form.email)) {
      setErrors({ email: 'Email is invalid' })
      return
    }

    setIsSendingOtp(true)
    try {
      await sendOtp(form.email, 'registration')
      setShowOtpInput(true)
      setErrors({})
    } catch (error) {
      setErrors({ 
        email: error.response?.data?.error || 'Failed to send OTP' 
      })
    } finally {
      setIsSendingOtp(false)
    }
  }

  const handleVerifyOtp = async () => {
    if (!otp) {
      setErrors({ otp: 'OTP is required' })
      return
    }

    setIsSendingOtp(true)
    try {
      await verifyOtp(form.email, otp, 'registration')
      setEmailVerified(true)
      setShowOtpInput(false)
      setErrors({})
    } catch (error) {
      setErrors({ 
        otp: error.response?.data?.error || 'Invalid OTP' 
      })
    } finally {
      setIsSendingOtp(false)
    }
  }

  // Forgot password handlers
  const handleForgotPassword = async () => {
    if (!resetEmail) {
      setErrors({ resetEmail: 'Email is required' })
      return
    }

    setIsSendingOtp(true)
    try {
      await sendOtp(resetEmail, 'password_reset')
      setResetStep(2)
      setErrors({})
    } catch (error) {
      setErrors({ 
        resetEmail: error.response?.data?.error || 'Failed to send OTP' 
      })
    } finally {
      setIsSendingOtp(false)
    }
  }

  const handleVerifyResetOtp = async () => {
    if (!resetOtp) {
      setErrors({ resetOtp: 'OTP is required' })
      return
    }

    setIsSendingOtp(true)
    try {
      await verifyOtp(resetEmail, resetOtp, 'password_reset')
      setResetStep(3)
      setErrors({})
    } catch (error) {
      setErrors({ 
        resetOtp: error.response?.data?.error || 'Invalid OTP' 
      })
    } finally {
      setIsSendingOtp(false)
    }
  }

  const handleResetPassword = async () => {
    if (!newPassword || !confirmNewPassword) {
      setErrors({ resetPassword: 'Both password fields are required' })
      return
    }

    if (newPassword.length < 6) {
      setErrors({ resetPassword: 'Password must be at least 6 characters' })
      return
    }

    if (newPassword !== confirmNewPassword) {
      setErrors({ resetPassword: 'Passwords do not match' })
      return
    }

    setIsSubmitting(true)
    try {
      await resetPassword(resetEmail, newPassword, resetOtp)
      setShowForgotPassword(false)
      setResetStep(1)
      setResetEmail('')
      setResetOtp('')
      setNewPassword('')
      setConfirmNewPassword('')
      setErrors({})
      // Optionally show success message
      alert('Password reset successfully! Please login with your new password.')
    } catch (error) {
      setErrors({ 
        resetPassword: error.response?.data?.error || 'Failed to reset password' 
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (isLogin) {
      // Login validation
      if (!form.email.trim()) newErrors.email = 'Email is required'
      if (!form.password.trim()) newErrors.password = 'Password is required'
    } else {
      // For registration, check if email is verified
      if (!emailVerified) {
        newErrors.email = 'Email must be verified before registration'
      }

      // Register validation
      if (!form.firstName.trim()) newErrors.firstName = 'First name is required'
      if (!form.lastName.trim()) newErrors.lastName = 'Last name is required'
      
      if (form.firstName.trim().toLowerCase() === form.lastName.trim().toLowerCase()) {
        newErrors.lastName = 'First and last names cannot be the same'
      }

      if (!form.email.trim()) newErrors.email = 'Email is required'
      if (!form.phone.trim()) newErrors.phone = 'Phone is required'
      if (!form.password.trim()) newErrors.password = 'Password is required'
      if (form.password.length < 6) newErrors.password = 'Password must be at least 6 characters'
      if (!isLogin && form.password !== form.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match'
      }
      if (!form.role) newErrors.role = 'Please select a role'

      // Security questions validation
      if (!form.securityQuestion1.trim()) newErrors.securityQuestion1 = 'Security question 1 is required'
      if (!form.securityAnswer1.trim()) newErrors.securityAnswer1 = 'Answer for question 1 is required'
      if (!form.securityQuestion2.trim()) newErrors.securityQuestion2 = 'Security question 2 is required'
      if (!form.securityAnswer2.trim()) newErrors.securityAnswer2 = 'Answer for question 2 is required'
      if (!form.securityQuestion3.trim()) newErrors.securityQuestion3 = 'Security question 3 is required'
      if (!form.securityAnswer3.trim()) newErrors.securityAnswer3 = 'Answer for question 3 is required'

      // Check for duplicate security questions
      const questions = [
        form.securityQuestion1,
        form.securityQuestion2,
        form.securityQuestion3
      ]
      const uniqueQuestions = new Set(questions)
      if (uniqueQuestions.size < 3) {
        newErrors.securityQuestion3 = 'All security questions must be different'
      }
    }

    // Email validation
    if (form.email && !/\S+@\S+\.\S+/.test(form.email)) {
      newErrors.email = 'Email is invalid'
    }

    // Phone validation
    if (!isLogin && form.phone) {
      const cleanedPhone = form.phone.replace(/\D/g, '')
      if (cleanedPhone.length !== 10) {
        newErrors.phone = 'Phone must be 10 digits'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setIsSubmitting(true)

    try {
      if (isLogin) {
        const response = await loginUser({
          email: form.email,
          password: form.password
        })
        login(response.data.user)
      } else {
        const response = await registerUser(form)
        login(response.data.user)
      }

      onSuccess()
      onClose()
    } catch (error) {
      console.error('Authentication error:', error)
      setErrors({ 
        submit: error.response?.data?.error || 'Authentication failed. Please try again.' 
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  if (!isOpen) return null

  // Forgot Password Flow
  if (showForgotPassword) {
    return (
      <div className="auth-modal-overlay" onClick={onClose}>
        <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
          <button className="auth-close-btn" onClick={onClose}>×</button>
          
          <div className="auth-header">
            <h2>Reset Password</h2>
            <p>Enter your email to receive a verification code</p>
          </div>

          <div className="auth-form">
            {resetStep === 1 && (
              <>
                <div className="form-group">
                  <label htmlFor="resetEmail">Email Address *</label>
                  <input
                    id="resetEmail"
                    type="email"
                    placeholder="Enter your email"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    disabled={isSendingOtp}
                  />
                  {errors.resetEmail && <div className="error-message">{errors.resetEmail}</div>}
                </div>

                <button 
                  type="button" 
                  className="auth-submit-btn"
                  onClick={handleForgotPassword}
                  disabled={isSendingOtp}
                >
                  {isSendingOtp ? 'Sending OTP...' : 'Send OTP'}
                </button>
              </>
            )}

            {resetStep === 2 && (
              <>
                <div className="form-group">
                  <label htmlFor="resetOtp">Enter OTP *</label>
                  <input
                    id="resetOtp"
                    type="text"
                    placeholder="Enter 6-digit OTP"
                    value={resetOtp}
                    onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    disabled={isSendingOtp}
                    maxLength="6"
                  />
                  {errors.resetOtp && <div className="error-message">{errors.resetOtp}</div>}
                </div>

                <button 
                  type="button" 
                  className="auth-submit-btn"
                  onClick={handleVerifyResetOtp}
                  disabled={isSendingOtp}
                >
                  {isSendingOtp ? 'Verifying...' : 'Verify OTP'}
                </button>
              </>
            )}

            {resetStep === 3 && (
              <>
                <div className="form-group">
                  <label htmlFor="newPassword">New Password *</label>
                  <input
                    id="newPassword"
                    type="password"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="confirmNewPassword">Confirm New Password *</label>
                  <input
                    id="confirmNewPassword"
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>

                {errors.resetPassword && <div className="error-message">{errors.resetPassword}</div>}

                <button 
                  type="button" 
                  className="auth-submit-btn"
                  onClick={handleResetPassword}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Resetting...' : 'Reset Password'}
                </button>
              </>
            )}

            <button 
              type="button" 
              className="auth-switch-btn"
              onClick={() => setShowForgotPassword(false)}
            >
              Back to Login
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-modal-overlay" onClick={onClose}>
      <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
        <button className="auth-close-btn" onClick={onClose}>×</button>
        
        <div className="auth-header">
          <h2>{isLogin ? 'Login to Your Account' : 'Create an Account'}</h2>
          <p>{isLogin ? 'Welcome back! Please login to continue.' : 'Join us for better shopping experience'}</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {!isLogin && (
            <>
              <div className="name-fields">
                <div className="form-group">
                  <label htmlFor="firstName">First Name *</label>
                  <input
                    id="firstName"
                    type="text"
                    placeholder="Enter your first name"
                    value={form.firstName}
                    onChange={(e) => handleChange('firstName', e.target.value)}
                    disabled={isSubmitting || !emailVerified}
                  />
                  {errors.firstName && <div className="error-message">{errors.firstName}</div>}
                </div>

                <div className="form-group">
                  <label htmlFor="middleName">Middle Name</label>
                  <input
                    id="middleName"
                    type="text"
                    placeholder="Enter your middle name (optional)"
                    value={form.middleName}
                    onChange={(e) => handleChange('middleName', e.target.value)}
                    disabled={isSubmitting || !emailVerified}
                  />
                  {errors.middleName && <div className="error-message">{errors.middleName}</div>}
                </div>

                <div className="form-group">
                  <label htmlFor="lastName">Last Name *</label>
                  <input
                    id="lastName"
                    type="text"
                    placeholder="Enter your last name"
                    value={form.lastName}
                    onChange={(e) => handleChange('lastName', e.target.value)}
                    disabled={isSubmitting || !emailVerified}
                  />
                  {errors.lastName && <div className="error-message">{errors.lastName}</div>}
                </div>
              </div>
            </>
          )}

          {!isLogin && emailVerified && (
            <div className="form-group">
              <label htmlFor="role">Account Type *</label>
              <select
                id="role"
                value={form.role}
                onChange={(e) => handleChange('role', e.target.value)}
                disabled={isSubmitting}
              >
                <option value="customer">Customer - Shop & Order Products</option>
                <option value="entrepreneur">Entrepreneur - Sell Your Products</option>
              </select>
              {errors.role && <div className="error-message">{errors.role}</div>}
              <p className="role-description">
                {form.role === 'customer' 
                  ? 'As a customer, you can browse and purchase products from the shop.'
                  : 'As an entrepreneur, you can add and manage your own products in your dashboard.'}
              </p>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">Email Address *</label>
            <div className="email-input-group">
              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={(e) => handleChange('email', e.target.value)}
                disabled={isSubmitting || (showOtpInput && !isLogin)}
              />
              {!isLogin && !emailVerified && (
                <button
                  type="button"
                  className="verify-email-btn"
                  onClick={showOtpInput ? handleVerifyOtp : handleSendOtp}
                  disabled={isSendingOtp || !form.email}
                >
                  {isSendingOtp ? 'Sending...' : showOtpInput ? 'Verify OTP' : 'Verify Email'}
                </button>
              )}
            </div>
            {errors.email && <div className="error-message">{errors.email}</div>}
            
            {showOtpInput && !isLogin && (
              <div className="otp-input-group">
                <input
                  type="text"
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  disabled={isSendingOtp}
                  maxLength="6"
                />
                {errors.otp && <div className="error-message">{errors.otp}</div>}
              </div>
            )}
            
            {emailVerified && !isLogin && (
              <div className="success-message">✓ Email verified successfully</div>
            )}
          </div>

          {!isLogin && (
            <div className="form-group">
              <label htmlFor="phone">Phone Number *</label>
              <input
                id="phone"
                type="tel"
                placeholder="Enter 10-digit phone number"
                value={form.phone}
                onChange={(e) => handleChange('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                disabled={isSubmitting || !emailVerified}
                maxLength="10"
              />
              {errors.phone && <div className="error-message">{errors.phone}</div>}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="password">Password *</label>
            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={(e) => handleChange('password', e.target.value)}
              disabled={isSubmitting || (!isLogin && !emailVerified)}
            />
            {errors.password && <div className="error-message">{errors.password}</div>}
          </div>

          {!isLogin && (
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password *</label>
              <input
                id="confirmPassword"
                type="password"
                placeholder="Confirm your password"
                value={form.confirmPassword}
                onChange={(e) => handleChange('confirmPassword', e.target.value)}
                disabled={isSubmitting || !emailVerified}
              />
              {errors.confirmPassword && <div className="error-message">{errors.confirmPassword}</div>}
            </div>
          )}

          {!isLogin && emailVerified && (
            <div className="security-questions">
              <h3>Security Questions</h3>
              <p className="security-subtitle">Please select and answer three security questions for account recovery</p>
              
              {[1, 2, 3].map((num) => (
                <div key={num} className="security-question-group">
                  <div className="form-group">
                    <label htmlFor={`securityQuestion${num}`}>Security Question {num} *</label>
                    <select
                      id={`securityQuestion${num}`}
                      value={form[`securityQuestion${num}`]}
                      onChange={(e) => handleChange(`securityQuestion${num}`, e.target.value)}
                      disabled={isSubmitting}
                    >
                      <option value="">Select a question</option>
                      {securityQuestions.map((question, index) => (
                        <option key={index} value={question}>
                          {question}
                        </option>
                      ))}
                    </select>
                    {errors[`securityQuestion${num}`] && (
                      <div className="error-message">{errors[`securityQuestion${num}`]}</div>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor={`securityAnswer${num}`}>Your Answer *</label>
                    <input
                      id={`securityAnswer${num}`}
                      type="text"
                      placeholder={`Enter your answer for question ${num}`}
                      value={form[`securityAnswer${num}`]}
                      onChange={(e) => handleChange(`securityAnswer${num}`, e.target.value)}
                      disabled={isSubmitting}
                    />
                    {errors[`securityAnswer${num}`] && (
                      <div className="error-message">{errors[`securityAnswer${num}`]}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {errors.submit && (
            <div className="error-message submit-error">{errors.submit}</div>
          )}

          <button 
            type="submit" 
            className="auth-submit-btn"
            disabled={isSubmitting || (!isLogin && !emailVerified)}
          >
            {isSubmitting ? 'Please Wait...' : (isLogin ? 'Login' : 'Create Account')}
          </button>
        </form>

        <div className="auth-footer">
          {isLogin ? (
            <p>
              Don't have an account?{' '}
              <button type="button" className="auth-switch-btn" onClick={switchMode}>
                Sign Up
              </button>
              {' '} | {' '}
              <button 
                type="button" 
                className="auth-switch-btn" 
                onClick={() => setShowForgotPassword(true)}
              >
                Forgot Password?
              </button>
            </p>
          ) : (
            <p>
              Already have an account?{' '}
              <button type="button" className="auth-switch-btn" onClick={switchMode}>
                Login
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
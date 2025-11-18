import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Check if user is logged in on app start
  useEffect(() => {
    const savedUser = localStorage.getItem('elitecart_user')
    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }
    setLoading(false)
  }, [])

  const login = (userData) => {
    // Ensure role is set, default to 'customer' if not present
    const userWithRole = {
      ...userData,
      role: userData.role || 'customer'
    }
    setUser(userWithRole)
    localStorage.setItem('elitecart_user', JSON.stringify(userWithRole))
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('elitecart_user')
  }

  const register = (userData) => {
    setUser(userData)
    localStorage.setItem('elitecart_user', JSON.stringify(userData))
  }

  return (
    <AuthContext.Provider value={{
      user,
      login,
      logout,
      register,
      loading,
      isAuthenticated: !!user
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
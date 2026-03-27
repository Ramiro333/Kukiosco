import { createContext, useContext, useState, useEffect } from 'react'
import { userApi } from '../api'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const savedUser = localStorage.getItem('kukiosco_user')
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser))
      } catch (e) {
        localStorage.removeItem('kukiosco_user')
      }
    }
    setLoading(false)
  }, [])

  const login = async (username, password) => {
    try {
      const response = await userApi.login({ username, password })
      if (response.data.id) {
        setUser(response.data)
        localStorage.setItem('kukiosco_user', JSON.stringify(response.data))
        toast.success('¡Bienvenido!')
        return { success: true }
      }
      return { success: false, error: response.data.error || 'Login failed' }
    } catch (error) {
      const message = error.userMessage || error.response?.data?.error || 'Error al iniciar sesión'
      toast.error(message)
      return { success: false, error: message }
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('kukiosco_user')
  }

  const hasPermission = (permission) => {
    if (!user) return false
    if (!user.permissions) return false
    return user.permissions.includes('*') || user.permissions.includes(permission)
  }

  const isAdmin = () => {
    return user?.role === 'ADMIN'
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, hasPermission, isAdmin, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
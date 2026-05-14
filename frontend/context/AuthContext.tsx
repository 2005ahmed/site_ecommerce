// context/AuthContext.tsx
'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import Cookies from 'js-cookie'
import { useRouter } from 'next/navigation'

interface User {
  id: number
  name: string
  email: string
  role: 'client' | 'admin'
}

interface AuthContextType {
  user: User | null
  token: string | null
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
  isAdmin: boolean
  isClient: boolean
  loading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  // ✅ Check token valida men Laravel 3la kol load
  useEffect(() => {
    async function checkAuth() {
      const savedToken = Cookies.get('token')
      const savedUser = Cookies.get('user')

      if (savedToken && savedUser) {
        try {
          // ✅ Verify token m3a Laravel
          const response = await fetch('http://127.0.0.1:8000/api/profile', {
            headers: {
              'Authorization': `Bearer ${savedToken}`,
              'Accept': 'application/json'
            }
          })

          if (response.ok) {
            // Token s7i7
            const userData = JSON.parse(savedUser)
            setUser(userData)
            setToken(savedToken)
          } else {
            // Token expired wlla khate2
            throw new Error('Token invalid')
          }
        } catch (error) {
          // ❌ Clear cookies ila token ma validach
          Cookies.remove('token')
          Cookies.remove('user')
          setUser(null)
          setToken(null)
        }
      }
      
      setLoading(false)
    }

    checkAuth()
  }, [])

  async function login(email: string, password: string) {
    const response = await fetch('http://127.0.0.1:8000/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || 'Login failed')
    }

    const data = await response.json()
    setUser(data.user)
    setToken(data.token)
    
    Cookies.set('token', data.token, { expires: 7 })
    Cookies.set('user', JSON.stringify(data.user), { expires: 7 })
    
    // ✅ Redirect 7sab role
    if (data.user.role === 'admin') {
      router.push('/admin')
    } else {
      router.push('/')
    }
  }

  async function register(name: string, email: string, password: string) {
    const response = await fetch('http://127.0.0.1:8000/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        name, 
        email, 
        password, 
        password_confirmation: password 
      })
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || 'Register failed')
    }

    const data = await response.json()
    setUser(data.user)
    setToken(data.token)
    
    Cookies.set('token', data.token, { expires: 7 })
    Cookies.set('user', JSON.stringify(data.user), { expires: 7 })
    
    if (data.user.role === 'admin') {
      router.push('/admin')
    } else {
      router.push('/')
    }
  }

  function logout() {
    // ✅ Logout men Laravel
    if (token) {
      fetch('http://127.0.0.1:8000/api/logout', {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        }
      }).catch(() => {})
    }
    
    setUser(null)
    setToken(null)
    Cookies.remove('token')
    Cookies.remove('user')
    router.push('/')
  }

  const isAdmin = user?.role === 'admin'
  const isClient = user?.role === 'client'

  return (
    <AuthContext.Provider value={{ 
      user, 
      token,
      login, 
      register, 
      logout, 
      isAdmin, 
      isClient, 
      loading 
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
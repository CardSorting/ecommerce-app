import { defineStore } from 'pinia'
import { jwtDecode } from 'jwt-decode'
import { ref, computed, readonly, onMounted } from 'vue'

interface User {
  id: number
  email: string
  name: string
  role: string
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  loading: boolean
}

export const useAuthStore = defineStore('auth', () => {
  // State
  const user = ref<User | null>(null)
  const token = ref<string | null>(null)
  const isAuthenticated = ref<boolean>(false)
  const loading = ref<boolean>(false)

  // Getters
  const isAdmin = computed(() => user.value?.role === 'admin')

  // Actions
  const setToken = (newToken: string) => {
    token.value = newToken
    localStorage.setItem('auth_token', newToken)

    try {
      const decoded = jwtDecode(newToken) as any
      user.value = {
        id: decoded.id,
        email: decoded.email,
        name: decoded.name,
        role: decoded.role
      }
      isAuthenticated.value = true
    } catch (error) {
      console.error('Invalid token:', error)
      logout()
    }
  }

  const login = async (email: string, password: string) => {
    loading.value = true
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()

      if (data.token) {
        setToken(data.token)
        return { success: true }
      } else {
        return { success: false, error: data.message || 'Login failed' }
      }
    } catch (error: any) {
      return { success: false, error: error.message || 'Login failed' }
    } finally {
      loading.value = false
    }
  }

  const register = async (name: string, email: string, password: string) => {
    loading.value = true
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, email, password })
      })

      const data = await response.json()

      if (data.token) {
        setToken(data.token)
        return { success: true }
      } else {
        return { success: false, error: data.message || 'Registration failed' }
      }
    } catch (error: any) {
      return { success: false, error: error.message || 'Registration failed' }
    } finally {
      loading.value = false
    }
  }

  const logout = () => {
    user.value = null
    token.value = null
    isAuthenticated.value = false
    localStorage.removeItem('auth_token')
  }

  const checkAuth = () => {
    const storedToken = localStorage.getItem('auth_token')
    if (storedToken) {
      try {
        const decoded = jwtDecode(storedToken) as any
        const currentTime = Date.now() / 1000

        if (decoded.exp > currentTime) {
          setToken(storedToken)
        } else {
          logout()
        }
      } catch (error) {
        logout()
      }
    }
  }

  // Initialize auth state
  onMounted(() => {
    checkAuth()
  })

  return {
    // State
    user: readonly(user),
    token: readonly(token),
    isAuthenticated: readonly(isAuthenticated),
    loading: readonly(loading),

    // Getters
    isAdmin,

    // Actions
    login,
    register,
    logout,
    checkAuth
  }
})

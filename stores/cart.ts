import { defineStore } from 'pinia'
import { ref, computed, readonly, watchEffect } from 'vue'
import { useAuthStore } from './auth'
import { useIndexedDB } from '../composables/useIndexedDB'

interface CartItem {
  id: number
  product_id: number
  name: string
  price: number
  quantity: number
  image?: string
}

interface CartState {
  items: CartItem[]
  loading: boolean
  error: string | null
  isOnline: boolean
}

export const useCartStore = defineStore('cart', () => {
  // State
  const items = ref<CartItem[]>([])
  const loading = ref<boolean>(false)
  const error = ref<string | null>(null)
  const isOnline = ref<boolean>(navigator.onLine)

  // IndexedDB composable
  const indexedDB = useIndexedDB()

  // Getters
  const itemCount = computed(() => items.value.reduce((total, item) => total + item.quantity, 0))
  const totalAmount = computed(() => items.value.reduce((total, item) => total + (item.price * item.quantity), 0))
  const isEmpty = computed(() => items.value.length === 0)

  // Auth store
  const authStore = useAuthStore()

  // Optimistic update helper
  const updateOptimistically = async (updateFn: () => Promise<void>, rollbackFn: () => void) => {
    const originalItems = [...items.value]
    try {
      await updateFn()
    } catch (err) {
      console.error('Cart operation failed:', err)
      // Rollback optimistic update
      items.value = originalItems
      error.value = err instanceof Error ? err.message : 'Operation failed'
      // Retry with server if online
      if (isOnline.value && authStore.isAuthenticated) {
        setTimeout(() => syncWithServer(), 1000)
      }
    }
  }

  // Actions
  const addItem = async (product: any, quantity: number = 1) => {
    error.value = null
    const originalItems = [...items.value]

    // Optimistic update
    const existingItem = items.value.find(item => item.product_id === product.id)
    if (existingItem) {
      existingItem.quantity += quantity
    } else {
      const newItem: CartItem = {
        id: Date.now(),
        product_id: product.id,
        name: product.name,
        price: product.price,
        quantity,
        image: product.images ? product.images[0] : undefined
      }
      items.value.push(newItem)
    }

    await updateOptimistically(
      async () => {
        if (authStore.isAuthenticated) {
          // Sync with server
          const response = await fetch('/api/cart', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${authStore.token}`
            },
            body: JSON.stringify({ product_id: product.id, quantity })
          })

          if (!response.ok) {
            throw new Error('Failed to sync with server')
          }
        } else {
          // Store in IndexedDB
          await indexedDB.addItem(product, quantity)
        }
      },
      () => {
        items.value = originalItems
      }
    )
  }

  const removeItem = async (productId: number) => {
    error.value = null
    const originalItems = [...items.value]

    // Optimistic update
    items.value = items.value.filter(item => item.product_id !== productId)

    await updateOptimistically(
      async () => {
        if (authStore.isAuthenticated) {
          const response = await fetch(`/api/cart/remove/${productId}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${authStore.token}`
            }
          })

          if (!response.ok) {
            throw new Error('Failed to sync with server')
          }
        } else {
          await indexedDB.removeItem(productId)
        }
      },
      () => {
        items.value = originalItems
      }
    )
  }

  const updateQuantity = async (productId: number, quantity: number) => {
    error.value = null
    const originalItems = [...items.value]

    // Optimistic update
    const item = items.value.find(item => item.product_id === productId)
    if (item) {
      if (quantity <= 0) {
        items.value = items.value.filter(item => item.product_id !== productId)
      } else {
        item.quantity = quantity
      }
    }

    await updateOptimistically(
      async () => {
        if (authStore.isAuthenticated) {
          const response = await fetch('/api/cart/update', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${authStore.token}`
            },
            body: JSON.stringify({ product_id: productId, quantity })
          })

          if (!response.ok) {
            throw new Error('Failed to sync with server')
          }
        } else {
          await indexedDB.updateQuantity(productId, quantity)
        }
      },
      () => {
        items.value = originalItems
      }
    )
  }

  const fetchCart = async () => {
    loading.value = true
    error.value = null

    try {
      if (authStore.isAuthenticated) {
        const response = await fetch('/api/cart', {
          headers: {
            'Authorization': `Bearer ${authStore.token}`
          }
        })

        if (response.ok) {
          const data = await response.json()
          items.value = data.items || []
        } else {
          throw new Error('Failed to fetch cart from server')
        }
      } else {
        // Load from IndexedDB
        const indexedDBItems = await indexedDB.getItems()
        items.value = indexedDBItems
      }
    } catch (err) {
      console.error('Error fetching cart:', err)
      error.value = err instanceof Error ? err.message : 'Failed to fetch cart'
      // Fallback to IndexedDB if server fails
      if (authStore.isAuthenticated) {
        try {
          const indexedDBItems = await indexedDB.getItems()
          items.value = indexedDBItems
        } catch (fallbackError) {
          console.error('Fallback to IndexedDB failed:', fallbackError)
        }
      }
    } finally {
      loading.value = false
    }
  }

  const clearCart = async () => {
    error.value = null
    const originalItems = [...items.value]

    // Optimistic update
    items.value = []

    await updateOptimistically(
      async () => {
        if (authStore.isAuthenticated) {
          const response = await fetch('/api/cart/clear', {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${authStore.token}`
            }
          })

          if (!response.ok) {
            throw new Error('Failed to sync with server')
          }
        } else {
          await indexedDB.clearCart()
        }
      },
      () => {
        items.value = originalItems
      }
    )
  }

  // Cart synchronization when user logs in
  const syncWithServer = async () => {
    if (!authStore.isAuthenticated) return

    try {
      // Get local cart items
      const localItems = await indexedDB.getItems()

      if (localItems.length === 0) {
        // Just fetch from server
        await fetchCart()
        return
      }

      // Merge local items with server cart
      for (const localItem of localItems) {
        try {
          await fetch('/api/cart', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${authStore.token}`
            },
            body: JSON.stringify({
              product_id: localItem.product_id,
              quantity: localItem.quantity
            })
          })
        } catch (error) {
          console.error('Error syncing item:', error)
        }
      }

      // Clear local cart after successful sync
      await indexedDB.clearCart()

      // Fetch updated cart from server
      await fetchCart()
    } catch (error) {
      console.error('Error syncing cart with server:', error)
    }
  }

  // Initialize cart on store creation
  const initializeCart = async () => {
    await fetchCart()

    // Watch for authentication changes
    watchEffect(() => {
      if (authStore.isAuthenticated && items.value.length === 0) {
        syncWithServer()
      }
    })

    // Watch for online/offline status
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        isOnline.value = true
        if (authStore.isAuthenticated) {
          syncWithServer()
        }
      })

      window.addEventListener('offline', () => {
        isOnline.value = false
      })
    }
  }

  // Initialize cart
  initializeCart()

  return {
    // State
    items: readonly(items),
    loading: readonly(loading),
    error: readonly(error),
    isOnline: readonly(isOnline),

    // Getters
    itemCount,
    totalAmount,
    isEmpty,

    // Actions
    addItem,
    removeItem,
    updateQuantity,
    fetchCart,
    clearCart,
    syncWithServer
  }
})

interface CartItem {
  id: number
  product_id: number
  name: string
  price: number
  quantity: number
  image?: string
}

interface IndexedDBConfig {
  databaseName: string
  storeName: string
  version: number
}

class IndexedDBManager {
  private db: IDBDatabase | null = null
  private config: IndexedDBConfig

  constructor(config: IndexedDBConfig) {
    this.config = config
  }

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.config.databaseName, this.config.version)

      request.onerror = () => {
        console.error('IndexedDB error:', request.error)
        reject(request.error)
      }

      request.onsuccess = () => {
        this.db = request.result
        console.log('IndexedDB initialized successfully')
        resolve()
      }

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result
        if (!db.objectStoreNames.contains(this.config.storeName)) {
          const store = db.createObjectStore(this.config.storeName, { keyPath: 'id' })
          store.createIndex('product_id', 'product_id', { unique: false })
          store.createIndex('created_at', 'created_at', { unique: false })
        }
      }
    })
  }

  async getAll(): Promise<CartItem[]> {
    if (!this.db) throw new Error('IndexedDB not initialized')

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.config.storeName], 'readonly')
      const store = transaction.objectStore(this.config.storeName)
      const request = store.getAll()

      request.onsuccess = () => {
        resolve(request.result)
      }

      request.onerror = () => {
        reject(request.error)
      }
    })
  }

  async getById(id: number): Promise<CartItem | null> {
    if (!this.db) throw new Error('IndexedDB not initialized')

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.config.storeName], 'readonly')
      const store = transaction.objectStore(this.config.storeName)
      const request = store.get(id)

      request.onsuccess = () => {
        resolve(request.result || null)
      }

      request.onerror = () => {
        reject(request.error)
      }
    })
  }

  async put(item: CartItem): Promise<void> {
    if (!this.db) throw new Error('IndexedDB not initialized')

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.config.storeName], 'readwrite')
      const store = transaction.objectStore(this.config.storeName)
      const request = store.put(item)

      request.onsuccess = () => {
        resolve()
      }

      request.onerror = () => {
        reject(request.error)
      }
    })
  }

  async delete(id: number): Promise<void> {
    if (!this.db) throw new Error('IndexedDB not initialized')

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.config.storeName], 'readwrite')
      const store = transaction.objectStore(this.config.storeName)
      const request = store.delete(id)

      request.onsuccess = () => {
        resolve()
      }

      request.onerror = () => {
        reject(request.error)
      }
    })
  }

  async clear(): Promise<void> {
    if (!this.db) throw new Error('IndexedDB not initialized')

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.config.storeName], 'readwrite')
      const store = transaction.objectStore(this.config.storeName)
      const request = store.clear()

      request.onsuccess = () => {
        resolve()
      }

      request.onerror = () => {
        reject(request.error)
      }
    })
  }

  async getByProductId(productId: number): Promise<CartItem | null> {
    if (!this.db) throw new Error('IndexedDB not initialized')

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.config.storeName], 'readonly')
      const store = transaction.objectStore(this.config.storeName)
      const index = store.index('product_id')
      const request = index.get(productId)

      request.onsuccess = () => {
        resolve(request.result || null)
      }

      request.onerror = () => {
        reject(request.error)
      }
    })
  }
}

export const useIndexedDB = () => {
  const config: IndexedDBConfig = {
    databaseName: 'EcommerceCartDB',
    storeName: 'cart_items',
    version: 1
  }

  const manager = new IndexedDBManager(config)
  let initialized = false

  const initialize = async () => {
    if (!initialized && typeof window !== 'undefined') {
      try {
        await manager.init()
        initialized = true
      } catch (error) {
        console.error('Failed to initialize IndexedDB:', error)
        throw error
      }
    }
  }

  const getItems = async (): Promise<CartItem[]> => {
    await initialize()
    try {
      return await manager.getAll()
    } catch (error) {
      console.error('Failed to get items from IndexedDB:', error)
      return []
    }
  }

  const addItem = async (product: any, quantity: number = 1): Promise<void> => {
    await initialize()
    try {
      const existingItem = await manager.getByProductId(product.id)

      if (existingItem) {
        const updatedItem = {
          ...existingItem,
          quantity: existingItem.quantity + quantity
        }
        await manager.put(updatedItem)
      } else {
        const newItem: CartItem = {
          id: Date.now(),
          product_id: product.id,
          name: product.name,
          price: product.price,
          quantity,
          image: product.images ? product.images[0] : undefined
        }
        await manager.put(newItem)
      }
    } catch (error) {
      console.error('Failed to add item to IndexedDB:', error)
      throw error
    }
  }

  const removeItem = async (productId: number): Promise<void> => {
    await initialize()
    try {
      const item = await manager.getByProductId(productId)
      if (item) {
        await manager.delete(item.id)
      }
    } catch (error) {
      console.error('Failed to remove item from IndexedDB:', error)
      throw error
    }
  }

  const updateQuantity = async (productId: number, quantity: number): Promise<void> => {
    await initialize()
    try {
      const item = await manager.getByProductId(productId)
      if (item) {
        if (quantity <= 0) {
          await manager.delete(item.id)
        } else {
          const updatedItem = { ...item, quantity }
          await manager.put(updatedItem)
        }
      }
    } catch (error) {
      console.error('Failed to update item quantity in IndexedDB:', error)
      throw error
    }
  }

  const clearCart = async (): Promise<void> => {
    await initialize()
    try {
      await manager.clear()
    } catch (error) {
      console.error('Failed to clear IndexedDB cart:', error)
      throw error
    }
  }

  return {
    getItems,
    addItem,
    removeItem,
    updateQuantity,
    clearCart
  }
}

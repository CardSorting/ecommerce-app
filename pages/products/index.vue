<template>
  <div>
    <!-- Page Header -->
    <v-container class="py-8">
      <v-row>
        <v-col cols="12">
          <h1 class="text-h3 font-weight-bold mb-4">Products</h1>
          <p class="text-body-1 text--secondary">
            Discover our amazing collection of products
          </p>
        </v-col>
      </v-row>
    </v-container>

    <!-- Filters and Search -->
    <v-container class="mb-8">
      <v-card class="pa-4">
        <v-row>
          <v-col cols="12" md="4">
            <v-text-field
              v-model="searchQuery"
              label="Search products..."
              prepend-inner-icon="mdi-magnify"
              clearable
              @input="debouncedSearch"
            />
          </v-col>
          <v-col cols="12" md="3">
            <v-select
              v-model="selectedCategory"
              :items="categories"
              item-text="name"
              item-value="slug"
              label="Category"
              clearable
              @change="fetchProducts"
            />
          </v-col>
          <v-col cols="12" md="2">
            <v-select
              v-model="sortBy"
              :items="sortOptions"
              label="Sort by"
              @change="fetchProducts"
            />
          </v-col>
          <v-col cols="12" md="3" class="text-right">
            <v-btn-toggle v-model="viewMode" mandatory>
              <v-btn value="grid" title="Grid View">
                <v-icon>mdi-view-grid</v-icon>
              </v-btn>
              <v-btn value="list" title="List View">
                <v-icon>mdi-view-list</v-icon>
              </v-btn>
            </v-btn-toggle>
          </v-col>
        </v-row>
      </v-card>
    </v-container>

    <!-- Loading State -->
    <v-container v-if="loading">
      <v-row>
        <v-col
          v-for="i in 8"
          :key="i"
          cols="12"
          sm="6"
          md="4"
          lg="3"
        >
          <v-skeleton-loader type="card" />
        </v-col>
      </v-row>
    </v-container>

    <!-- Products Grid -->
    <v-container v-else-if="products.length > 0">
      <!-- Grid View -->
      <v-row v-if="viewMode === 'grid'">
        <v-col
          v-for="product in products"
          :key="product.id"
          cols="12"
          sm="6"
          md="4"
          lg="3"
        >
          <v-card class="product-card h-100">
            <v-img
              :src="product.images ? product.images[0] : 'https://via.placeholder.com/300x200?text=No+Image'"
              height="200"
              class="grey lighten-2"
            />
            <v-card-title class="pb-2">
              {{ product.name }}
            </v-card-title>
            <v-card-text class="pb-2">
              <p class="text-body-2 text--secondary mb-2">
                {{ product.description?.substring(0, 100) }}...
              </p>
              <div class="d-flex align-center justify-space-between">
                <span class="text-h6 primary--text font-weight-bold">
                  ${{ product.price }}
                </span>
                <span class="text-caption text--secondary">
                  Stock: {{ product.stock || 0 }}
                </span>
              </div>
            </v-card-text>
            <v-card-actions>
              <v-btn
                color="primary"
                block
                :to="`/products/${product.id}`"
              >
                View Details
              </v-btn>
              <v-btn
                color="secondary"
                outlined
                block
                @click="addToCart(product)"
                :disabled="!product.stock || product.stock <= 0"
              >
                <v-icon left>mdi-cart-plus</v-icon>
                Add to Cart
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>

      <!-- List View -->
      <v-row v-else>
        <v-col cols="12">
          <v-card
            v-for="product in products"
            :key="product.id"
            class="mb-4"
          >
            <v-card-text>
              <v-row align="center">
                <v-col cols="12" md="3">
                  <v-img
                    :src="product.images ? product.images[0] : 'https://via.placeholder.com/300x200?text=No+Image'"
                    height="150"
                    width="200"
                    class="grey lighten-2"
                  />
                </v-col>
                <v-col cols="12" md="6">
                  <h3 class="text-h6 mb-2">{{ product.name }}</h3>
                  <p class="text-body-2 text--secondary mb-3">
                    {{ product.description?.substring(0, 200) }}...
                  </p>
                  <div class="d-flex align-center">
                    <span class="text-h6 primary--text font-weight-bold mr-4">
                      ${{ product.price }}
                    </span>
                    <span class="text-caption text--secondary">
                      Stock: {{ product.stock || 0 }}
                    </span>
                  </div>
                </v-col>
                <v-col cols="12" md="3" class="text-right">
                  <v-btn
                    color="primary"
                    class="mb-2"
                    block
                    :to="`/products/${product.id}`"
                  >
                    View Details
                  </v-btn>
                  <v-btn
                    color="secondary"
                    outlined
                    block
                    @click="addToCart(product)"
                    :disabled="!product.stock || product.stock <= 0"
                  >
                    <v-icon left>mdi-cart-plus</v-icon>
                    Add to Cart
                  </v-btn>
                </v-col>
              </v-row>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </v-container>

    <!-- No Products -->
    <v-container v-else>
      <v-row>
        <v-col cols="12" class="text-center">
          <v-icon size="64" color="grey" class="mb-4">mdi-package-variant</v-icon>
          <h3 class="text-h5 mb-2">No products found</h3>
          <p class="text-body-1 text--secondary mb-4">
            Try adjusting your search criteria or browse all products
          </p>
          <v-btn color="primary" @click="clearFilters">
            Clear Filters
          </v-btn>
        </v-col>
      </v-row>
    </v-container>

    <!-- Pagination -->
    <v-container v-if="totalPages > 1" class="py-8">
      <v-row>
        <v-col cols="12" class="text-center">
          <v-pagination
            v-model="currentPage"
            :length="totalPages"
            :total-visible="7"
            @input="fetchProducts"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useCartStore } from '../../stores/cart'

// Types
interface Product {
  id: number
  name: string
  description: string
  price: number
  images: string[]
  stock: number
  category_id?: number
}

interface Category {
  id: number
  name: string
  slug: string
  description: string
}

// Get cart store
const cartStore = useCartStore()

// State
const products = ref<Product[]>([])
const categories = ref<Category[]>([])
const loading = ref(true)
const searchQuery = ref('')
const selectedCategory = ref('')
const sortBy = ref('name')
const viewMode = ref('grid')
const currentPage = ref(1)
const totalPages = ref(1)
const itemsPerPage = 12

// Computed
const sortOptions = [
  { text: 'Name A-Z', value: 'name' },
  { text: 'Name Z-A', value: '-name' },
  { text: 'Price Low to High', value: 'price' },
  { text: 'Price High to Low', value: '-price' }
]

// Methods
const fetchProducts = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams({
      page: currentPage.value.toString(),
      limit: itemsPerPage.toString(),
      sort: sortBy.value
    })

    if (searchQuery.value) {
      params.append('search', searchQuery.value)
    }

    if (selectedCategory.value) {
      params.append('category', selectedCategory.value)
    }

    const response = await fetch(`/api/products?${params}`)
    if (response.ok) {
      const data = await response.json()
      products.value = data.products || []
      totalPages.value = Math.ceil((data.total || 0) / itemsPerPage)
    }
  } catch (error) {
    console.error('Error fetching products:', error)
  } finally {
    loading.value = false
  }
}

const fetchCategories = async () => {
  try {
    const response = await fetch('/api/categories')
    if (response.ok) {
      categories.value = await response.json()
    }
  } catch (error) {
    console.error('Error fetching categories:', error)
  }
}

const addToCart = async (product: Product) => {
  try {
    await cartStore.addItem(product)
    // Show success notification
    alert('Product added to cart!')
  } catch (error) {
    console.error('Error adding to cart:', error)
    alert('Failed to add product to cart')
  }
}

const debouncedSearch = (() => {
  let timeout: ReturnType<typeof setTimeout>
  return () => {
    clearTimeout(timeout)
    timeout = setTimeout(() => {
      currentPage.value = 1
      fetchProducts()
    }, 300)
  }
})()

const clearFilters = () => {
  searchQuery.value = ''
  selectedCategory.value = ''
  sortBy.value = 'name'
  currentPage.value = 1
  fetchProducts()
}

// Lifecycle
onMounted(() => {
  fetchCategories()
  fetchProducts()
})
</script>

<style scoped>
.product-card {
  transition: transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out;
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}
</style>

<template>
  <div>
    <!-- Hero Section -->
    <v-container class="py-16">
      <v-row align="center">
        <v-col cols="12" md="6">
          <h1 class="text-h2 font-weight-bold mb-4">
            Welcome to Our <br />
            <span class="primary--text">E-Commerce Store</span>
          </h1>
          <p class="text-h6 mb-6 text--secondary">
            Discover amazing products at unbeatable prices.
            Shop with confidence and enjoy fast, secure delivery.
          </p>
          <div class="d-flex flex-wrap gap-4">
            <v-btn
              color="primary"
              size="large"
              to="/products"
              class="px-8"
            >
              Shop Now
              <v-icon right>mdi-arrow-right</v-icon>
            </v-btn>
            <v-btn
              outlined
              color="primary"
              size="large"
              to="/about"
              class="px-8"
            >
              Learn More
            </v-btn>
          </div>
        </v-col>
        <v-col cols="12" md="6">
          <v-img
            src="https://via.placeholder.com/600x400?text=E-Commerce+Hero"
            alt="E-commerce shopping"
            class="rounded-lg"
          />
        </v-col>
      </v-row>
    </v-container>

    <!-- Features Section -->
    <v-container class="py-16">
      <v-row>
        <v-col cols="12" class="text-center mb-8">
          <h2 class="text-h3 font-weight-bold">Why Shop With Us?</h2>
          <p class="text-body-1 text--secondary mt-2">
            We provide the best shopping experience with top-quality service
          </p>
        </v-col>
      </v-row>
      <v-row>
        <v-col cols="12" md="4" class="text-center">
          <v-icon size="64" color="primary" class="mb-4">mdi-truck-fast</v-icon>
          <h3 class="text-h5 mb-2">Fast Delivery</h3>
          <p class="text-body-2 text--secondary">
            Get your orders delivered quickly and safely to your doorstep
          </p>
        </v-col>
        <v-col cols="12" md="4" class="text-center">
          <v-icon size="64" color="primary" class="mb-4">mdi-shield-check</v-icon>
          <h3 class="text-h5 mb-2">Secure Payment</h3>
          <p class="text-body-2 text--secondary">
            Your payment information is protected with industry-leading security
          </p>
        </v-col>
        <v-col cols="12" md="4" class="text-center">
          <v-icon size="64" color="primary" class="mb-4">mdi-headset</v-icon>
          <h3 class="text-h5 mb-2">24/7 Support</h3>
          <p class="text-body-2 text--secondary">
            Our customer support team is here to help you anytime, anywhere
          </p>
        </v-col>
      </v-row>
    </v-container>

    <!-- Featured Products Section -->
    <v-container class="py-16">
      <v-row>
        <v-col cols="12" class="text-center mb-8">
          <h2 class="text-h3 font-weight-bold">Featured Products</h2>
          <p class="text-body-1 text--secondary mt-2">
            Check out our most popular products
          </p>
        </v-col>
      </v-row>
      <v-row v-if="loading">
        <v-col
          v-for="i in 4"
          :key="i"
          cols="12"
          sm="6"
          md="3"
        >
          <v-skeleton-loader type="card" />
        </v-col>
      </v-row>
      <v-row v-else-if="featuredProducts.length > 0">
        <v-col
          v-for="product in featuredProducts"
          :key="product.id"
          cols="12"
          sm="6"
          md="3"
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
              <div class="d-flex align-center">
                <span class="text-h6 primary--text font-weight-bold">
                  ${{ product.price }}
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
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>
      <v-row v-else>
        <v-col cols="12" class="text-center">
          <p class="text-body-1 text--secondary">No featured products available</p>
        </v-col>
      </v-row>
    </v-container>

    <!-- Categories Section -->
    <v-container class="py-16">
      <v-row>
        <v-col cols="12" class="text-center mb-8">
          <h2 class="text-h3 font-weight-bold">Shop by Category</h2>
          <p class="text-body-1 text--secondary mt-2">
            Explore products by category
          </p>
        </v-col>
      </v-row>
      <v-row>
        <v-col
          v-for="category in categories"
          :key="category.id"
          cols="6"
          sm="4"
          md="3"
        >
          <v-card
            class="text-center pa-4"
            :to="`/products?category=${category.slug}`"
          >
            <v-icon size="48" color="primary" class="mb-2">
              mdi-package-variant
            </v-icon>
            <h3 class="text-h6">{{ category.name }}</h3>
            <p class="text-body-2 text--secondary">
              {{ category.description }}
            </p>
          </v-card>
        </v-col>
      </v-row>
    </v-container>

    <!-- Newsletter Section -->
    <v-container class="py-16">
      <v-card color="primary" class="text-center pa-8">
        <h2 class="text-h4 white--text mb-4">Stay Updated</h2>
        <p class="text-body-1 white--text mb-6">
          Subscribe to our newsletter for the latest products and exclusive deals
        </p>
        <v-row justify="center">
          <v-col cols="12" md="6">
            <v-text-field
              v-model="newsletterEmail"
              label="Enter your email"
              outlined
              dense
              hide-details
              class="mb-4"
            />
            <v-btn
              color="secondary"
              size="large"
              @click="subscribeNewsletter"
              :loading="subscribing"
            >
              Subscribe
            </v-btn>
          </v-col>
        </v-row>
      </v-card>
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

// Types
interface Product {
  id: number
  name: string
  description: string
  price: number
  images: string[]
}

interface Category {
  id: number
  name: string
  slug: string
  description: string
}

// State
const featuredProducts = ref<Product[]>([])
const categories = ref<Category[]>([])
const loading = ref(true)
const newsletterEmail = ref('')
const subscribing = ref(false)

// Methods
const fetchFeaturedProducts = async () => {
  try {
    const response = await fetch('/api/products?featured=true&limit=4')
    if (response.ok) {
      featuredProducts.value = await response.json()
    }
  } catch (error) {
    console.error('Error fetching featured products:', error)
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

const subscribeNewsletter = async () => {
  if (!newsletterEmail.value) return

  subscribing.value = true
  try {
    // TODO: Implement newsletter subscription
    await new Promise(resolve => setTimeout(resolve, 1000))
    alert('Successfully subscribed to newsletter!')
    newsletterEmail.value = ''
  } catch (error) {
    console.error('Error subscribing to newsletter:', error)
    alert('Failed to subscribe. Please try again.')
  } finally {
    subscribing.value = false
  }
}

// Lifecycle
onMounted(() => {
  fetchFeaturedProducts()
  fetchCategories()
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

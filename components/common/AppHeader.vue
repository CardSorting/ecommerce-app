<template>
  <v-app-bar app color="primary" dark>
    <v-app-bar-nav-icon @click="drawer = !drawer" />

    <v-toolbar-title>
      <NuxtLink to="/" class="text-decoration-none white--text">
        E-Commerce Store
      </NuxtLink>
    </v-toolbar-title>

    <v-spacer />

    <!-- Search Bar -->
    <v-text-field
      v-model="searchQuery"
      prepend-inner-icon="mdi-magnify"
      placeholder="Search products..."
      single-line
      hide-details
      class="mr-4"
      style="max-width: 300px"
      @keyup.enter="performSearch"
    />

    <!-- Navigation Links -->
    <v-btn text to="/products">
      <v-icon left>mdi-storefront</v-icon>
      Products
    </v-btn>

    <!-- Cart Button -->
    <v-btn text to="/cart" class="ml-2">
      <v-icon left>mdi-shopping-cart</v-icon>
      Cart
      <v-chip
        v-if="cartStore.itemCount > 0"
        color="secondary"
        size="small"
        class="ml-1"
      >
        {{ cartStore.itemCount }}
      </v-chip>
    </v-btn>

    <!-- Auth Buttons -->
    <template v-if="!authStore.isAuthenticated">
      <v-btn text to="/auth/login" class="ml-2">
        <v-icon left>mdi-login</v-icon>
        Login
      </v-btn>
      <v-btn text to="/auth/register" class="ml-2">
        <v-icon left>mdi-account-plus</v-icon>
        Register
      </v-btn>
    </template>

    <template v-else>
      <!-- User Menu -->
      <v-menu offset-y>
        <template v-slot:activator="{ on, attrs }">
          <v-btn text v-bind="attrs" v-on="on" class="ml-2">
            <v-icon left>mdi-account</v-icon>
            {{ authStore.user?.name }}
            <v-icon right>mdi-chevron-down</v-icon>
          </v-btn>
        </template>

        <v-list>
          <v-list-item to="/profile">
            <v-list-item-icon>
              <v-icon>mdi-account-outline</v-icon>
            </v-list-item-icon>
            <v-list-item-title>Profile</v-list-item-title>
          </v-list-item>

          <v-list-item to="/orders">
            <v-list-item-icon>
              <v-icon>mdi-package-variant</v-icon>
            </v-list-item-icon>
            <v-list-item-title>Orders</v-list-item-title>
          </v-list-item>

          <v-list-item v-if="authStore.isAdmin" to="/admin">
            <v-list-item-icon>
              <v-icon>mdi-cog</v-icon>
            </v-list-item-icon>
            <v-list-item-title>Admin</v-list-item-title>
          </v-list-item>

          <v-divider />

          <v-list-item @click="logout">
            <v-list-item-icon>
              <v-icon>mdi-logout</v-icon>
            </v-list-item-icon>
            <v-list-item-title>Logout</v-list-item-title>
          </v-list-item>
        </v-list>
      </v-menu>
    </template>
  </v-app-bar>

  <!-- Navigation Drawer -->
  <v-navigation-drawer v-model="drawer" app temporary>
    <v-list>
      <v-list-item to="/">
        <v-list-item-icon>
          <v-icon>mdi-home</v-icon>
        </v-list-item-icon>
        <v-list-item-title>Home</v-list-item-title>
      </v-list-item>

      <v-list-item to="/products">
        <v-list-item-icon>
          <v-icon>mdi-storefront</v-icon>
        </v-list-item-icon>
        <v-list-item-title>Products</v-list-item-title>
      </v-list-item>

      <v-list-item to="/cart">
        <v-list-item-icon>
          <v-icon>mdi-shopping-cart</v-icon>
        </v-list-item-icon>
        <v-list-item-title>
          Cart
          <v-chip
            v-if="cartStore.itemCount > 0"
            color="secondary"
            size="small"
            class="ml-2"
          >
            {{ cartStore.itemCount }}
          </v-chip>
        </v-list-item-title>
      </v-list-item>

      <v-divider />

      <template v-if="!authStore.isAuthenticated">
        <v-list-item to="/auth/login">
          <v-list-item-icon>
            <v-icon>mdi-login</v-icon>
          </v-list-item-icon>
          <v-list-item-title>Login</v-list-item-title>
        </v-list-item>

        <v-list-item to="/auth/register">
          <v-list-item-icon>
            <v-icon>mdi-account-plus</v-icon>
          </v-list-item-icon>
          <v-list-item-title>Register</v-list-item-title>
        </v-list-item>
      </template>

      <template v-else>
        <v-list-item to="/profile">
          <v-list-item-icon>
            <v-icon>mdi-account-outline</v-icon>
          </v-list-item-icon>
          <v-list-item-title>Profile</v-list-item-title>
        </v-list-item>

        <v-list-item to="/orders">
          <v-list-item-icon>
            <v-icon>mdi-package-variant</v-icon>
          </v-list-item-icon>
          <v-list-item-title>Orders</v-list-item-title>
        </v-list-item>

        <v-list-item v-if="authStore.isAdmin" to="/admin">
          <v-list-item-icon>
            <v-icon>mdi-cog</v-icon>
          </v-list-item-icon>
          <v-list-item-title>Admin</v-list-item-title>
        </v-list-item>

        <v-divider />

        <v-list-item @click="logout">
          <v-list-item-icon>
            <v-icon>mdi-logout</v-icon>
          </v-list-item-icon>
          <v-list-item-title>Logout</v-list-item-title>
        </v-list-item>
      </template>
    </v-list>
  </v-navigation-drawer>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuthStore } from '../../stores/auth'
import { useCartStore } from '../../stores/cart'

// Stores
const authStore = useAuthStore()
const cartStore = useCartStore()

// State
const drawer = ref(false)
const searchQuery = ref('')

// Methods
const performSearch = () => {
  if (searchQuery.value.trim()) {
    // Use NuxtLink programmatically by setting window.location
    window.location.href = `/products?search=${encodeURIComponent(searchQuery.value)}`
  }
}

const logout = () => {
  authStore.logout()
  window.location.href = '/'
}

// Initialize cart on component mount
onMounted(() => {
  cartStore.fetchCart()
})
</script>

<style scoped>
.v-app-bar {
  z-index: 1000;
}
</style>

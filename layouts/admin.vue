<template>
  <div>
    <AppHeader />
    <div class="flex">
      <!-- Sidebar -->
      <aside class="w-64 bg-gray-800 text-white min-h-screen">
        <div class="p-6">
          <h1 class="text-2xl font-bold">Admin Panel</h1>
        </div>
        <nav class="mt-6">
          <NuxtLink
            to="/admin"
            class="flex items-center px-6 py-3 hover:bg-gray-700"
            :class="{ 'bg-gray-700': $route.path === '/admin' }"
          >
            <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z"></path>
            </svg>
            Dashboard
          </NuxtLink>
          <NuxtLink
            to="/admin/products"
            class="flex items-center px-6 py-3 hover:bg-gray-700"
            :class="{ 'bg-gray-700': $route.path.startsWith('/admin/products') }"
          >
            <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
            </svg>
            Products
          </NuxtLink>
          <NuxtLink
            to="/admin/categories"
            class="flex items-center px-6 py-3 hover:bg-gray-700"
            :class="{ 'bg-gray-700': $route.path.startsWith('/admin/categories') }"
          >
            <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
            </svg>
            Categories
          </NuxtLink>
          <NuxtLink
            to="/admin/orders"
            class="flex items-center px-6 py-3 hover:bg-gray-700"
            :class="{ 'bg-gray-700': $route.path.startsWith('/admin/orders') }"
          >
            <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
            </svg>
            Orders
          </NuxtLink>
          <NuxtLink
            to="/admin/users"
            class="flex items-center px-6 py-3 hover:bg-gray-700"
            :class="{ 'bg-gray-700': $route.path.startsWith('/admin/users') }"
          >
            <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"></path>
            </svg>
            Users
          </NuxtLink>
        </nav>
      </aside>

      <!-- Main Content -->
      <main class="flex-1 bg-gray-100 min-h-screen">
        <div class="p-6">
          <slot />
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const route = useRoute()

// Check if user is admin (this would need proper implementation)
const authStore = useAuthStore()
const user = authStore.user

// Redirect if not admin (simplified check)
if (!user || user.role !== 'admin') {
  // For now, just log the error - proper redirect would be implemented here
  console.error('Access denied: Admin role required')
}
</script>

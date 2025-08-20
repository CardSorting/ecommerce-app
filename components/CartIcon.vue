<template>
  <div class="relative inline-block">
    <button
      @click="$emit('toggle-cart')"
      class="relative p-2 text-gray-700 hover:text-gray-900 focus:outline-none focus:text-gray-900"
      :class="{ 'animate-pulse': cartStore.loading }"
    >
      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.293 2.293A1 1 0 006 16h12M7 13v4a2 2 0 002 2h6a2 2 0 002-2v-4" />
      </svg>

      <!-- Cart item count badge -->
      <span
        v-if="cartStore.itemCount > 0"
        class="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center"
        :class="{ 'animate-bounce': cartStore.loading }"
      >
        {{ cartStore.itemCount }}
      </span>
    </button>

    <!-- Online/Offline indicator -->
    <div
      class="absolute -bottom-1 -right-1 w-3 h-3 rounded-full"
      :class="cartStore.isOnline ? 'bg-green-500' : 'bg-red-500'"
      title="Cart sync status"
    ></div>

    <!-- Error indicator -->
    <div
      v-if="cartStore.error"
      class="absolute top-0 left-0 w-2 h-2 bg-red-500 rounded-full animate-ping"
      title="Cart sync error"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { useCartStore } from '../stores/cart'

const cartStore = useCartStore()

defineEmits<{
  'toggle-cart': []
}>()
</script>

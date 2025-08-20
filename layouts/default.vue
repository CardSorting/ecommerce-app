<template>
  <div>
    <!-- Navigation Header -->
    <AppHeader />

    <!-- Main Content -->
    <main class="min-h-screen">
      <slot />
    </main>

    <!-- Footer -->
    <AppFooter />
  </div>
</template>

<script setup lang="ts">
// Auto-imported composables and components
// useHead, useAuthStore, etc. will be available
</script>

<style scoped>
/* Layout-specific styles if needed */
</style>

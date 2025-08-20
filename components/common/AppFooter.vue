<template>
  <v-footer color="grey lighten-4" class="mt-8">
    <v-container>
      <v-row>
        <v-col cols="12" md="4">
          <h3 class="mb-4">E-Commerce Store</h3>
          <p class="text-body-2">
            Your one-stop shop for quality products at great prices.
            Shop with confidence and enjoy fast, reliable delivery.
          </p>
        </v-col>

        <v-col cols="12" md="2">
          <h4 class="mb-4">Quick Links</h4>
          <div class="d-flex flex-column">
            <NuxtLink to="/products" class="text-body-2 mb-2">Products</NuxtLink>
            <NuxtLink to="/categories" class="text-body-2 mb-2">Categories</NuxtLink>
            <NuxtLink to="/about" class="text-body-2 mb-2">About Us</NuxtLink>
            <NuxtLink to="/contact" class="text-body-2">Contact</NuxtLink>
          </div>
        </v-col>

        <v-col cols="12" md="2">
          <h4 class="mb-4">Customer Service</h4>
          <div class="d-flex flex-column">
            <NuxtLink to="/help" class="text-body-2 mb-2">Help Center</NuxtLink>
            <NuxtLink to="/shipping" class="text-body-2 mb-2">Shipping Info</NuxtLink>
            <NuxtLink to="/returns" class="text-body-2 mb-2">Returns</NuxtLink>
            <NuxtLink to="/faq" class="text-body-2">FAQ</NuxtLink>
          </div>
        </v-col>

        <v-col cols="12" md="4">
          <h4 class="mb-4">Connect With Us</h4>
          <div class="d-flex">
            <v-btn icon class="mr-2" href="https://facebook.com" target="_blank">
              <v-icon>mdi-facebook</v-icon>
            </v-btn>
            <v-btn icon class="mr-2" href="https://twitter.com" target="_blank">
              <v-icon>mdi-twitter</v-icon>
            </v-btn>
            <v-btn icon class="mr-2" href="https://instagram.com" target="_blank">
              <v-icon>mdi-instagram</v-icon>
            </v-btn>
            <v-btn icon href="https://linkedin.com" target="_blank">
              <v-icon>mdi-linkedin</v-icon>
            </v-btn>
          </div>
          <div class="mt-4">
            <h5>Newsletter</h5>
            <v-text-field
              v-model="email"
              label="Enter your email"
              outlined
              dense
              hide-details
              class="mt-2"
            />
            <v-btn color="primary" class="mt-2" block>
              Subscribe
            </v-btn>
          </div>
        </v-col>
      </v-row>

      <v-divider class="my-4" />

      <v-row>
        <v-col cols="12" class="text-center">
          <p class="text-body-2 mb-0">
            © {{ new Date().getFullYear() }} E-Commerce Store. All rights reserved.
          </p>
        </v-col>
      </v-row>
    </v-container>
  </v-footer>
</template>

<script setup lang="ts">
import { ref } from 'vue'

// State
const email = ref('')
</script>

<style scoped>
.v-footer {
  margin-top: auto;
}
</style>

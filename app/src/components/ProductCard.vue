<script setup>
import { money } from '../format.js';

defineProps({
  product: { type: Object, required: true },
  favorite: { type: Boolean, default: false },
  deferred: { type: Boolean, default: false },
});

defineEmits(['add', 'favorite', 'view']);
</script>

<template>
  <article class="product-card" :class="{ 'is-deferred': deferred }" :data-product-card="product.id">
    <button
      class="favorite-button"
      type="button"
      :aria-label="`${product.nameJa}をお気に入りに追加`"
      :aria-pressed="favorite"
      @click="$emit('favorite', product.id)"
    >
      {{ favorite ? '♥' : '♡' }}
    </button>
    <div class="product-visual">
      <span v-if="product.badge" class="product-badge">{{ product.badge }}</span>
      <span aria-hidden="true">{{ product.icon }}</span>
    </div>
    <div class="product-info">
      <div class="product-meta">
        <span>{{ product.category }}</span>
        <span>★ {{ product.rating.toFixed(1) }}</span>
      </div>
      <h3>{{ product.nameJa }}</h3>
      <p class="product-description">{{ product.description }}</p>
      <div class="price-row">
        <span class="price">{{ money(product.price) }}</span>
        <span v-if="product.oldPrice" class="old-price">{{ money(product.oldPrice) }}</span>
      </div>
      <div class="card-actions">
        <button class="secondary-button quick-view-button" type="button" :aria-label="`${product.nameJa}の詳細を見る`" @click="$emit('view', product)">詳細</button>
        <button class="primary-button add-button" type="button" @click="$emit('add', product.id)">カートに追加</button>
      </div>
    </div>
  </article>
</template>

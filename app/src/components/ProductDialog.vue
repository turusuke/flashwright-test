<script setup>
import { ref } from 'vue';
import { money } from '../format.js';
import { useLightDismiss } from '../useLightDismiss.js';

const emit = defineEmits(['add']);
const dialog = ref();
const product = ref(null);
const selectedVariant = ref('');

useLightDismiss(dialog);

function open(nextProduct) {
  product.value = nextProduct;
  selectedVariant.value = nextProduct.variants[0];
  dialog.value.showModal();
}

function add() {
  emit('add', product.value.id, selectedVariant.value);
  dialog.value.close();
}

defineExpose({ open });
</script>

<template>
  <dialog ref="dialog" class="product-dialog" closedby="any" :aria-labelledby="product ? `product-dialog-${product.id}` : undefined">
    <button class="dialog-close icon-button" type="button" aria-label="商品詳細を閉じる" @click="dialog.close()">×</button>
    <div v-if="product" class="product-detail">
      <div class="detail-visual" aria-hidden="true">{{ product.icon }}</div>
      <div class="detail-copy">
        <p class="eyebrow">{{ product.category.toUpperCase() }}</p>
        <h1 :id="`product-dialog-${product.id}`">{{ product.nameJa }}</h1>
        <p>{{ product.description }}</p>
        <div class="price-row">
          <span class="price">{{ money(product.price) }}</span>
          <span v-if="product.oldPrice" class="old-price">{{ money(product.oldPrice) }}</span>
        </div>
        <p>在庫 {{ product.stock }}点 · ★ {{ product.rating.toFixed(1) }}</p>
        <fieldset class="variant-fieldset">
          <legend>カラー</legend>
          <div class="variant-list">
            <label v-for="variant in product.variants" :key="variant" class="variant-option">
              <input v-model="selectedVariant" type="radio" name="variant" :value="variant">
              <span>{{ variant }}</span>
            </label>
          </div>
        </fieldset>
        <button class="primary-button add-button" type="button" @click="add">選択したカラーをカートに追加</button>
      </div>
    </div>
  </dialog>
</template>

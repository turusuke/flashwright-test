<script setup>
import { computed, ref } from 'vue';
import { money } from '../format.js';
import { useLightDismiss } from '../useLightDismiss.js';

const props = defineProps({
  items: { type: Array, required: true },
  totals: { type: Object, required: true },
});
const emit = defineEmits(['checkout', 'coupon', 'decrease', 'increase', 'remove']);
const dialog = ref();
const couponCode = ref('');
const couponMessage = ref('');
const couponError = ref(false);

useLightDismiss(dialog);

const shippingNote = computed(() => {
  if (props.totals.subtotal >= 30000) return '送料無料が適用されました';
  if (props.totals.subtotal > 0) return `あと${money(30000 - props.totals.subtotal)}で送料無料`;
  return '';
});

function open() {
  dialog.value.showModal();
}

function close() {
  dialog.value.close();
}

function applyCoupon() {
  const valid = couponCode.value.trim().toUpperCase() === 'FLASH10';
  couponMessage.value = valid ? '10%OFFクーポンを適用しました' : 'クーポンコードが正しくありません';
  couponError.value = !valid;
  emit('coupon', valid ? 'FLASH10' : null);
}

function checkout() {
  close();
  emit('checkout');
}

defineExpose({ open });
</script>

<template>
  <dialog ref="dialog" class="cart-drawer" closedby="any" aria-labelledby="cart-title">
    <header class="drawer-header">
      <div>
        <p class="eyebrow">YOUR CART</p>
        <h1 id="cart-title">ショッピングカート</h1>
      </div>
      <button class="icon-button" type="button" aria-label="カートを閉じる" @click="close">×</button>
    </header>

    <div class="cart-body">
      <div v-if="items.length" class="cart-items">
        <article v-for="item in items" :key="item.id" class="cart-item" :data-cart-item="item.id">
          <span class="cart-item-icon" aria-hidden="true">{{ item.product.icon }}</span>
          <div>
            <h2>{{ item.product.nameJa }}</h2>
            <p>{{ item.variant }} · {{ money(item.product.price) }}</p>
            <div class="quantity" :aria-label="`${item.product.nameJa}の数量`">
              <button type="button" aria-label="数量を減らす" @click="emit('decrease', item.id)">−</button>
              <strong data-item-quantity>{{ item.quantity }}</strong>
              <button type="button" aria-label="数量を増やす" @click="emit('increase', item.id)">＋</button>
            </div>
          </div>
          <button class="remove-button" type="button" @click="emit('remove', item.id)">削除</button>
        </article>
      </div>
      <div v-else class="empty-cart">
        <span aria-hidden="true">🛒</span>
        <p>カートは空です</p>
        <button class="secondary-button" type="button" @click="close">商品を見る</button>
      </div>
    </div>

    <footer v-if="items.length" class="cart-summary">
      <form class="coupon-form" action="/coupon" method="post" @submit.prevent="applyCoupon">
        <label id="coupon-label" for="coupon">クーポンコード</label>
        <div class="coupon-row">
          <input id="coupon" v-model="couponCode" name="coupon" placeholder="FLASH10" autocomplete="off" autocapitalize="characters" spellcheck="false">
          <button class="secondary-button" type="submit">適用</button>
        </div>
        <p class="form-message" :class="{ error: couponError }" aria-live="polite">{{ couponMessage }}</p>
      </form>
      <dl class="totals">
        <div><dt>小計</dt><dd data-subtotal>{{ money(totals.subtotal) }}</dd></div>
        <div v-if="totals.discount"><dt>クーポン割引</dt><dd data-discount>−{{ money(totals.discount) }}</dd></div>
        <div><dt>送料</dt><dd data-shipping>{{ totals.shipping === 0 ? '無料' : money(totals.shipping) }}</dd></div>
        <div class="total-row"><dt>合計</dt><dd data-total>{{ money(totals.total) }}</dd></div>
      </dl>
      <p class="shipping-note">{{ shippingNote }}</p>
      <button class="primary-button checkout-button" type="button" @click="checkout">購入手続きへ</button>
    </footer>
  </dialog>
</template>

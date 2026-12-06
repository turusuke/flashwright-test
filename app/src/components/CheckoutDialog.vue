<script setup>
import { nextTick, ref } from 'vue';
import { useLightDismiss } from '../useLightDismiss.js';

const props = defineProps({ orderNumberFactory: { type: Function, required: true } });
const dialog = ref();
const form = ref();
const complete = ref(false);
const message = ref('');
const orderNumber = ref('');
const formData = ref({ name: '', email: '', postal: '', prefecture: '', address: '', payment: 'card' });

useLightDismiss(dialog);

function open() {
  complete.value = false;
  message.value = '';
  dialog.value.showModal();
}

function showValidationMessage(event) {
  event.target.setAttribute('aria-invalid', 'true');
  message.value = '配送先をすべて正しく入力してください';
}

function clearFieldError(event) {
  if (event.target.validity.valid) event.target.setAttribute('aria-invalid', 'false');
}

async function submit() {
  message.value = '';
  orderNumber.value = props.orderNumberFactory();
  complete.value = true;
  await nextTick();
  document.querySelector('#order-complete-title')?.focus();
}

function finish() {
  dialog.value.close();
  form.value?.reset();
  formData.value = { name: '', email: '', postal: '', prefecture: '', address: '', payment: 'card' };
}

defineExpose({ open });
</script>

<template>
  <dialog ref="dialog" class="checkout-dialog" closedby="any" :aria-labelledby="complete ? 'order-complete-title' : 'checkout-title'">
    <button class="dialog-close icon-button" type="button" aria-label="購入手続きを閉じる" @click="dialog.close()">×</button>

    <div v-if="!complete">
      <p class="eyebrow">CHECKOUT</p>
      <h1 id="checkout-title">配送先とお支払い</h1>
      <form ref="form" class="checkout-form" action="/orders" method="post" @submit.prevent="submit" @invalid.capture="showValidationMessage" @input="clearFieldError">
        <div class="form-grid">
          <div class="field">
            <label for="checkout-name">お名前</label>
            <input id="checkout-name" v-model="formData.name" name="name" autocomplete="name" required autofocus>
          </div>
          <div class="field">
            <label for="checkout-email">メールアドレス</label>
            <span id="email-hint" class="field-hint">例：you@example.com</span>
            <input id="checkout-email" v-model="formData.email" type="email" name="email" autocomplete="email" aria-describedby="email-hint" required autocapitalize="none" spellcheck="false">
          </div>
          <div class="field">
            <label for="checkout-postal">郵便番号</label>
            <span id="postal-hint" class="field-hint">ハイフンなし7桁</span>
            <input id="checkout-postal" v-model="formData.postal" name="postal" autocomplete="postal-code" inputmode="numeric" pattern="[0-9]{7}" placeholder="1234567" aria-describedby="postal-hint" required>
          </div>
          <div class="field">
            <label for="checkout-prefecture">都道府県</label>
            <select id="checkout-prefecture" v-model="formData.prefecture" name="prefecture" autocomplete="address-level1" required>
              <option value="">選択してください</option>
              <option>東京都</option><option>大阪府</option><option>福岡県</option>
            </select>
          </div>
          <div class="field field-wide">
            <label for="checkout-address">住所（任意）</label>
            <textarea id="checkout-address" v-model="formData.address" name="address" autocomplete="street-address" rows="2"></textarea>
          </div>
        </div>
        <fieldset>
          <legend>お支払い方法</legend>
          <label class="payment-option"><input v-model="formData.payment" type="radio" name="payment" value="card">クレジットカード</label>
          <label class="payment-option"><input v-model="formData.payment" type="radio" name="payment" value="cod">代金引換</label>
        </fieldset>
        <p class="form-message error" aria-live="polite">{{ message }}</p>
        <button class="primary-button checkout-button" type="submit">注文を確定する</button>
      </form>
    </div>

    <div v-else class="order-complete">
      <span class="success-mark" aria-hidden="true">✓</span>
      <p class="eyebrow">ORDER COMPLETE</p>
      <h1 id="order-complete-title" tabindex="-1">ご注文ありがとうございます</h1>
      <p>注文番号 <strong data-order-number>{{ orderNumber }}</strong> を受け付けました。</p>
      <button class="primary-button" type="button" @click="finish">ストアへ戻る</button>
    </div>
  </dialog>
</template>

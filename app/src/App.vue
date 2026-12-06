<script setup>
import { computed, reactive, ref } from 'vue';
import CartDrawer from './components/CartDrawer.vue';
import CheckoutDialog from './components/CheckoutDialog.vue';
import ProductCard from './components/ProductCard.vue';
import ProductDialog from './components/ProductDialog.vue';
import { products } from './products.js';

const categories = ['すべて', ...new Set(products.map(product => product.category))];
const queryInput = ref('');
const query = ref('');
const category = ref('すべて');
const sort = ref('featured');
const favorites = reactive(new Set());
const cart = reactive(new Map());
const coupon = ref(null);
const toast = ref('');
const cartDrawer = ref();
const productDialog = ref();
const checkoutDialog = ref();
let toastTimer;

const productById = id => products.find(product => product.id === id);

const filteredProducts = computed(() => {
  const normalizedQuery = query.value.toLocaleLowerCase('ja');
  return products
    .filter(product => {
      const searchable = `${product.name} ${product.nameJa} ${product.description}`.toLocaleLowerCase('ja');
      return (!normalizedQuery || searchable.includes(normalizedQuery)) && (category.value === 'すべて' || product.category === category.value);
    })
    .toSorted((a, b) => {
      if (sort.value === 'price-asc') return a.price - b.price;
      if (sort.value === 'price-desc') return b.price - a.price;
      if (sort.value === 'rating') return b.rating - a.rating;
      return products.indexOf(a) - products.indexOf(b);
    });
});

const cartItems = computed(() => [...cart.values()].map(item => ({ ...item, product: productById(item.id) })));
const cartCount = computed(() => cartItems.value.reduce((sum, item) => sum + item.quantity, 0));
const totals = computed(() => {
  const subtotal = cartItems.value.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discount = coupon.value === 'FLASH10' ? Math.floor(subtotal * 0.1) : 0;
  const shipping = subtotal === 0 || subtotal >= 30000 ? 0 : 500;
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
});

function search() {
  query.value = queryInput.value.trim();
}

function resetFilters() {
  queryInput.value = '';
  query.value = '';
  category.value = 'すべて';
}

function toggleFavorite(id) {
  favorites.has(id) ? favorites.delete(id) : favorites.add(id);
}

function showToast(message) {
  toast.value = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.value = ''; }, 1400);
}

function addToCart(id, variant = productById(id).variants[0]) {
  const current = cart.get(id);
  cart.set(id, { id, variant, quantity: (current?.quantity ?? 0) + 1 });
  showToast(`${productById(id).nameJa}をカートに追加しました`);
}

function openProduct(product) {
  productDialog.value.open(product);
}

function updateQuantity(id, delta) {
  const item = cart.get(id);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) cart.delete(id);
}

function completeOrder() {
  const amount = cartItems.value.reduce((sum, item) => sum + item.quantity * item.product.price, 0);
  const orderNumber = `DS-${String(100000 + amount).slice(-6)}`;
  cart.clear();
  coupon.value = null;
  return orderNumber;
}
</script>

<template>
  <a class="skip-link visually-hidden" href="#catalog-title">商品一覧へ移動</a>
  <header class="site-header">
    <a class="brand" href="/" aria-label="Demo Store ホーム">
      <span class="brand-mark">D</span><span>Demo Store</span>
    </a>
    <nav aria-label="ストアナビゲーション">
      <button class="cart-trigger" type="button" aria-label="カートを開く" @click="cartDrawer.open()">
        <span aria-hidden="true">🛒</span><span>カート</span><span class="cart-count" data-cart-count>{{ cartCount }}</span>
      </button>
    </nav>
  </header>

  <main>
    <section class="catalog" aria-labelledby="catalog-title">
      <div class="catalog-heading">
        <div><p class="eyebrow">CATALOG</p><h2 id="catalog-title" tabindex="-1">商品を探す</h2></div>
        <p class="result-count" aria-live="polite"><strong>{{ filteredProducts.length }}</strong>件の商品</p>
      </div>

      <search>
        <form class="search-bar" action="/" method="get" aria-label="商品検索" @submit.prevent="search">
          <label class="search-field" for="product-search">
            <span class="visually-hidden">商品名で検索</span><span aria-hidden="true">⌕</span>
            <input id="product-search" v-model="queryInput" type="search" name="query" placeholder="商品名やキーワードで検索" autocomplete="off" autocorrect="off" spellcheck="false">
          </label>
          <button class="primary-button search-button" type="submit">検索</button>
        </form>
      </search>

      <div class="catalog-tools">
        <div class="category-list" aria-label="カテゴリーで絞り込む">
          <button v-for="item in categories" :key="item" class="category-button" type="button" :aria-pressed="category === item" @click="category = item">{{ item }}</button>
        </div>
        <label class="sort-control" for="sort-products">
          <span>並べ替え</span>
          <select id="sort-products" v-model="sort">
            <option value="featured">おすすめ順</option><option value="price-asc">価格が安い順</option><option value="price-desc">価格が高い順</option><option value="rating">評価が高い順</option>
          </select>
        </label>
      </div>

      <div v-if="filteredProducts.length" class="product-grid">
        <ProductCard
          v-for="(product, index) in filteredProducts"
          :key="product.id"
          :product="product"
          :favorite="favorites.has(product.id)"
          :deferred="index > 2"
          @add="addToCart"
          @favorite="toggleFavorite"
          @view="openProduct"
        />
      </div>
      <div v-else class="empty-results">
        <span aria-hidden="true">🔎</span><h3>商品が見つかりませんでした</h3><p>検索条件を変えてもう一度お試しください。</p>
        <button class="secondary-button" type="button" @click="resetFilters">条件をリセット</button>
      </div>
    </section>
  </main>

  <CartDrawer
    ref="cartDrawer"
    :items="cartItems"
    :totals="totals"
    @checkout="checkoutDialog.open()"
    @coupon="coupon = $event"
    @decrease="updateQuantity($event, -1)"
    @increase="updateQuantity($event, 1)"
    @remove="cart.delete($event)"
  />
  <ProductDialog ref="productDialog" @add="addToCart" />
  <CheckoutDialog ref="checkoutDialog" :order-number-factory="completeOrder" />
  <div class="toast" :class="{ 'is-visible': toast }" role="status" aria-live="polite">{{ toast }}</div>
</template>

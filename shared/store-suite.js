export function registerStoreSuite(test, expect) {
  const storeUrl = process.env.STORE_URL ?? 'http://127.0.0.1:4173';

  for (let run = 1; run <= 4; run += 1) {
    test(`商品を検索して絞り込み、価格順に並べ替える ${run}`, async ({ page }) => {
      await page.goto(storeUrl);
      await expect(page.locator('[data-product-card]')).toHaveCount(12);

      await page.getByRole('searchbox', { name: '商品名で検索' }).fill('充電');
      await page.getByRole('button', { name: '検索', exact: true }).click();
      await expect(page.locator('[data-product-card]')).toHaveCount(1);
      await expect(page.getByRole('heading', { name: 'GaN充電器' })).toBeVisible();

      await page.getByRole('searchbox', { name: '商品名で検索' }).fill('');
      await page.getByRole('button', { name: '検索', exact: true }).click();
      await page.getByRole('button', { name: '入力機器' }).click();
      await expect(page.locator('[data-product-card]')).toHaveCount(2);

      await page.getByRole('button', { name: 'すべて' }).click();
      await page.getByLabel('並べ替え').selectOption('price-asc');
      await expect(page.locator('[data-product-card]').first().getByRole('heading')).toHaveText('フォーカスタイマー');
    });
  }

  for (let run = 1; run <= 4; run += 1) {
    test(`商品詳細でカラーを選んでカートへ追加する ${run}`, async ({ page }) => {
      await page.goto(storeUrl);
      const keyboard = page.locator('[data-product-card="keyboard"]');
      await keyboard.getByRole('button', { name: 'メカニカルキーボードの詳細を見る' }).click();
      const dialog = page.getByRole('dialog');
      await expect(dialog.getByRole('heading', { name: 'メカニカルキーボード' })).toBeVisible();
      await dialog.getByText('Graphite', { exact: true }).click();
      await dialog.getByRole('button', { name: '選択したカラーをカートに追加' }).click();
      await expect(page.locator('[data-cart-count]')).toHaveText('1');

      await page.getByRole('button', { name: 'カートを開く' }).click();
      await expect(page.locator('[data-cart-item="keyboard"]')).toContainText('Graphite');
    });
  }

  for (let run = 1; run <= 4; run += 1) {
    test(`カートで数量と送料を再計算する ${run}`, async ({ page }) => {
      await page.goto(storeUrl);
      await page.locator('[data-product-card="keyboard"]').getByRole('button', { name: 'カートに追加' }).click();
      await page.locator('[data-product-card="mouse"]').getByRole('button', { name: 'カートに追加' }).click();
      await page.getByRole('button', { name: 'カートを開く' }).click();
      await page.locator('[data-cart-item="keyboard"]').getByRole('button', { name: '数量を増やす' }).click();

      await expect(page.locator('[data-subtotal]')).toHaveText('￥29,000');
      await expect(page.locator('[data-shipping]')).toHaveText('￥500');
      await expect(page.locator('[data-total]')).toHaveText('￥29,500');
      await expect(page.locator('[data-cart-count]')).toHaveText('3');
    });
  }

  for (let run = 1; run <= 4; run += 1) {
    test(`クーポンを適用して合計金額を更新する ${run}`, async ({ page }) => {
      await page.goto(storeUrl);
      await page.locator('[data-product-card="monitor"]').getByRole('button', { name: 'カートに追加' }).click();
      await page.locator('[data-product-card="headphones"]').getByRole('button', { name: 'カートに追加' }).click();
      await page.getByRole('button', { name: 'カートを開く' }).click();
      await page.getByLabel('クーポンコード').fill('FLASH10');
      await page.getByRole('button', { name: '適用' }).click();

      await expect(page.locator('[data-subtotal]')).toHaveText('￥33,000');
      await expect(page.locator('[data-discount]')).toHaveText('−￥3,300');
      await expect(page.locator('[data-shipping]')).toHaveText('無料');
      await expect(page.locator('[data-total]')).toHaveText('￥29,700');
    });
  }

  for (let run = 1; run <= 4; run += 1) {
    test(`カートの商品を減らして空にする ${run}`, async ({ page }) => {
      await page.goto(storeUrl);
      await page.locator('[data-product-card="hub"]').getByRole('button', { name: 'カートに追加' }).click();
      await page.getByRole('button', { name: 'カートを開く' }).click();
      await page.locator('[data-cart-item="hub"]').getByRole('button', { name: '数量を減らす' }).click();

      await expect(page.getByText('カートは空です')).toBeVisible();
      await expect(page.locator('[data-cart-count]')).toHaveText('0');
    });
  }

  for (let run = 1; run <= 4; run += 1) {
    test(`入力検証後に注文を確定する ${run}`, async ({ page }) => {
      await page.goto(storeUrl);
      await page.locator('[data-product-card="monitor"]').getByRole('button', { name: 'カートに追加' }).click();
      await page.locator('[data-product-card="speaker"]').getByRole('button', { name: 'カートに追加' }).click();
      await page.getByRole('button', { name: 'カートを開く' }).click();
      await page.getByRole('button', { name: '購入手続きへ' }).click();

      const checkout = page.getByRole('dialog');
      await checkout.getByRole('button', { name: '注文を確定する' }).click();
      await expect(checkout.getByText('配送先をすべて正しく入力してください')).toBeVisible();
      await checkout.getByLabel('お名前').fill('山田 太郎');
      await checkout.getByLabel('メールアドレス').fill('taro@example.com');
      await checkout.getByLabel('郵便番号').fill('1000001');
      await checkout.getByLabel('都道府県').selectOption('東京都');
      await checkout.getByRole('button', { name: '注文を確定する' }).click();

      await expect(checkout.getByRole('heading', { name: 'ご注文ありがとうございます' })).toBeVisible();
      await expect(checkout.locator('[data-order-number]')).toHaveText(/DS-[0-9]{6}/);
      await expect(page.locator('[data-cart-count]')).toHaveText('0');
    });
  }
}

# Flashwright benchmark demo

検索、絞り込み、商品詳細、カート、クーポン、購入手続きを備えたデモストアを使い、同じ24件のE2EテストをPlaywright、Flashwright、Playwright互換の厳格設定を使うFlashwrightで実行します。
測定対象はコマンド開始から終了までの時間です。

## ストアを開く

```bash
npm install
npm run demo
```

ブラウザーで`http://127.0.0.1:4173`を開きます。

## 実行方法

Node.js 22.18以降が必要です。

```bash
npm run install:bench
npm run bench
```

短時間で動作だけ確かめる場合は3回測定します。

```bash
npm run bench:quick
```

ウォームアップを各実装で1回実行した後、実装の順序を往復させながら既定では7回ずつ測定します。
ローカル再実行を高速化するFlashwrightのウォームセッションは無効にしています。
両実装はFlashwrightがインストールした同じChromium実行ファイルと、同じローカルストアサーバーを使います。

結果は`results/latest.md`、`results/latest.json`、`results/latest.csv`に保存します。

## Vue実装の構成

- `app/src/App.vue`：検索、カテゴリー、並べ替え、カート状態
- `app/src/components/ProductCard.vue`：商品カード
- `app/src/components/ProductDialog.vue`：商品詳細とカラー選択
- `app/src/components/CartDrawer.vue`：カート、数量、送料、クーポン
- `app/src/components/CheckoutDialog.vue`：配送先入力、検証、注文完了
- `app/src/styles.css`：レスポンシブレイアウトとアクセシビリティ対応
- `vite.config.js`：Vueのビルド設定

## 比較する三つの条件

- `playwright`：Playwright 1.64.1の既定値
- `flashwright`：Flashwright 1.64.1-flashwright.12の既定値
- `flashwright-strict`：新しいコンテキストをテストごとに作り、アニメーション待ちと通常のアサーション待ちを有効にしたFlashwright

このデモはフレームワークの起動とブラウザー操作のオーバーヘッドが見えやすい小規模テストです。
アプリケーション側の待ち時間が長いテストスイートでは、相対的な差が小さくなる可能性があります。

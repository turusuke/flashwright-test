# Benchmark result

- Date: 2026-12-05T17:35:40.729Z
- Node.js: v26.14.0
- Measured runs: 7
- Chromium: `/Users/turusuke/Library/Caches/ms-playwright/chromium-1248/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`

| Implementation | Median | Min | Max | Mean | Speedup vs Playwright |
|---|---:|---:|---:|---:|---:|
| playwright | 10.428 s | 10.307 s | 10.555 s | 10.433 s | 1.00x |
| flashwright | 5.132 s | 5.108 s | 5.209 s | 5.147 s | 2.03x |
| flashwright-strict | 8.319 s | 8.141 s | 8.452 s | 8.287 s | 1.25x |

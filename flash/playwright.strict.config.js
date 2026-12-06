import base from './playwright.config.js';
import { defineConfig } from '@playwright/test';

export default defineConfig(base, {
  testOrder: 'file',
  use: {
    ...base.use,
    isolation: 'strict',
    waitForAnimations: true,
    failFastWhenIdle: false,
  },
});

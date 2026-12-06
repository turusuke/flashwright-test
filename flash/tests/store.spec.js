import { test, expect } from '@playwright/test';
import { registerStoreSuite } from '../../shared/store-suite.js';

registerStoreSuite(test, expect);

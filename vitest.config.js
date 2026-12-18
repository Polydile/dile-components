import { defineConfig } from 'vitest/config';
import { playwright } from '@vitest/browser-playwright';
import { scannerMlAssets } from './packages/scanner/vite-plugin.js';

export default defineConfig({
  // Self-hosted ML detector files used by the dile-scanner tests. The extra
  // folders are for the tests that need files not loaded yet by another test
  // (the first plugin is the one that provides virtual:dile-scanner-ml).
  plugins: [
    scannerMlAssets(),
    scannerMlAssets({ path: 'test-ml-cached' }),
    scannerMlAssets({ path: 'test-ml-slow' }),
  ],
  test: {
    include: ['packages/**/*.spec.js'],
    browser: {
      enabled: true,
      provider: playwright(),
      headless: true,
      instances: [
        { browser: 'chromium' },
      ],
    },
  },
});

import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'toukatsu-yumeguri',
    compatibilityDate: '2026-05-24',
    observability: {
      enabled: true,
    },
    assets: {
      htmlHandling: 'auto-trailing-slash',
      notFoundHandling: '404-page',
      runWorkerFirst: ['/csp-report'],
    },
    env: {
      ASSETS: bindings.assets(),
    },
  },
});

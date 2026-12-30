import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { userCount } from './scripts/user-count.mjs';

// https://vitejs.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  define: { __USER_COUNT__: JSON.stringify(userCount()) },
  build: {
    target: 'es2020',
    cssMinify: true,
    // Client-only chunk splitting. The SSR bundle is a single file consumed by
    // scripts/prerender.mjs, so we skip manualChunks for it.
    rollupOptions: isSsrBuild
      ? {
          output: { format: 'esm' },
        }
      : {
          output: {
            // "-v2-": the CDN in front of the site cached a 404 for the previous entry script's address (it was asked
            // for before that deploy was live, and /assets/* answers carry a one-year cache header), so it needed a new one.
            entryFileNames: 'assets/[name]-v2-[hash].js',
            manualChunks: {
              'vendor-react': ['react', 'react-dom', 'react-router-dom'],
            },
          },
        },
  },
  // Bundle React ecosystem packages into the SSR artifact via Rollup so their
  // CJS/ESM interop is resolved at build time. Without this, react-router(-dom)
  // v7's "node" export condition resolves to CJS and named imports fail.
  ssr: {
    noExternal: ['react-router', 'react-router-dom', 'react-helmet-async'],
  },
}));

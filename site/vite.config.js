import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

// The showcase page. It has its own root and its own output folder next to the app's files, so
// `npm run build` (the app) stays exactly as it is. Run the app's build first: it empties dist/.
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  base: './', // works under any folder
  plugins: [svelte()],
  server: { port: 4174, strictPort: true, fs: { allow: ['..'] } },
  preview: { port: 4174, strictPort: true },
  build: { outDir: '../dist/party', emptyOutDir: true },
});

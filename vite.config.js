import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Everything (code, fonts, styles) is inlined so the build is one HTML file.
export default defineConfig({
  plugins: [viteSingleFile()],
  build: { assetsInlineLimit: 1e8, chunkSizeWarningLimit: 5000 },
});

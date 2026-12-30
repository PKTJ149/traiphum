import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `vite build` puts everything (code, fonts, styles) into one HTML file that opens by double click.
// `vite build --mode web` keeps the pictures and models as separate files for the website: the host takes at most 25 MiB per file.
export default defineConfig(({ mode }) => mode === 'web'
  ? { build: { outDir: 'dist-web', chunkSizeWarningLimit: 5000 }, publicDir: 'web' }
  : { plugins: [viteSingleFile()], publicDir: false, build: { assetsInlineLimit: 1e8, chunkSizeWarningLimit: 5000 } });

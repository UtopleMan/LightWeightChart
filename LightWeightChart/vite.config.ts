import { defineConfig } from 'vite';
import { resolve } from 'path';

// Bundles the interop + copied drawing library into a single ES module served
// by the RCL at _content/LightWeightChart/js/lightweight-charts-interop.js.
// lightweight-charts + fancy-canvas are bundled in (not external) so the C#
// side loads one self-contained module — no separate UMD / window global.
export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      formats: ['es'],
      fileName: () => 'lightweight-charts-interop.js',
    },
    outDir: 'wwwroot/js',
    emptyOutDir: false,
    minify: false,
    sourcemap: false,
  },
});

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(({mode}) => {
  // Bản "legacy": dùng three.js r162 (còn hỗ trợ WebGL1) cho máy đời cũ không có WebGL2.
  const isLegacy = mode === 'legacy';
  const legacyThree = path.resolve(__dirname, 'node_modules/three-legacy');
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error || isLegacy) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: isLegacy
        ? [
            {find: '@', replacement: path.resolve(__dirname, '.')},
            {find: /^three$/, replacement: path.join(legacyThree, 'build/three.module.js')},
            {
              find: /^three\/(?:examples\/jsm|addons)\/(.*)$/,
              replacement: path.join(legacyThree, 'examples/jsm') + '/$1',
            },
          ]
        : [{find: '@', replacement: path.resolve(__dirname, '.')}],
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

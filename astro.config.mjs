import { readFile, writeFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';

const base = '/keel';

/** Скрипти, які імпортують інші скрипти, браузер знаходить із запізненням. Підказує про них одразу в <head> */
const preloadScripts = {
  name: 'preload-scripts',
  hooks: {
    'astro:build:done': async ({ dir, assets }) => {
      for (const file of [...assets.values()].flat()) {
        if (!file.pathname.endsWith('.html')) continue;
        const html = await readFile(file, 'utf8');
        const chunks = new Set();
        for (const [, src] of html.matchAll(/<script type="module" src="([^"]+)"/g)) {
          const code = await readFile(new URL(src.slice(base.length + 1), dir), 'utf8');
          for (const [, name] of code.matchAll(/(?:from|import)\s*["'`]\.\/([^"'`]+\.js)["'`]/g))
            chunks.add(`<link rel="modulepreload" href="${base}/_astro/${name}">`);
        }
        await writeFile(file, html.replace('</head>', () => `${[...chunks].join('')}</head>`));
      }
    },
  },
};

// Адреса на GitHub Pages: https://trokozik.github.io/keel
export default defineConfig({
  site: 'https://trokozik.github.io',
  base,
  // Стилі всередині HTML: сторінка малюється без очікування окремих CSS-файлів
  build: { inlineStylesheets: 'always' },
  integrations: [preloadScripts],
});

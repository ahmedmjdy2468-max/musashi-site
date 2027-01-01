import { defineConfig, type Plugin } from 'vite';
import { renderPage } from './src/render/page.ts';

/** Writes the whole Arabic page into index.html, so the content exists before any script runs. */
const prerender = (): Plugin => ({
  name: 'cosmos-prerender',
  transformIndexHtml: {
    order: 'post',
    handler: (html) => html.replace('<!--page-->', () => renderPage()),
  },
});

export default defineConfig({
  base: './',
  plugins: [prerender()],
  build: { target: 'es2022', assetsInlineLimit: 0 },
});

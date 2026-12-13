import {defineConfig} from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://rk8hub.github.io',
  base: '/Book-and-Quill/',
  vite: {
    plugins: [tailwindcss()],
  },
});

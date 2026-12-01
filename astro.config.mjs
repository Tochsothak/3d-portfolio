import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://tochsothak.github.io',
  base: '/3d-portfolio',
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
  },
});

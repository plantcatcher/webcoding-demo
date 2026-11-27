import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://webcoding.com.cn',
  vite: { plugins: [tailwindcss()] },
  integrations: [sitemap()],
});

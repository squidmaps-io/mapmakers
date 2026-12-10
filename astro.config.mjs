import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages reports http:// for the custom domain while Cloudflare proxies it; the site is only
// served over HTTPS, so upgrade the scheme for canonicals, sitemap, OG tags and JSON-LD.
const site = new URL(process.env.SITE_URL || 'https://mapbuildercheatsheet.squidmaps.io');
if (site.protocol === 'http:' && !['localhost', '127.0.0.1', '[::1]'].includes(site.hostname)) site.protocol = 'https:';

export default defineConfig({
  site: site.href.replace(/\/$/, ''),
  base: process.env.BASE_PATH || '/',
  vite: { plugins: [tailwindcss()] },
});

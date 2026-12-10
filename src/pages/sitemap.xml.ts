import type { APIRoute } from 'astro';
import { CHECKED } from '../data/tools';
import { absUrl } from '../lib/site';

export const GET: APIRoute = () =>
  new Response(
    [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      `  <url><loc>${absUrl('/')}</loc><lastmod>${CHECKED.iso}</lastmod></url>`,
      '</urlset>',
      '',
    ].join('\n'),
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );

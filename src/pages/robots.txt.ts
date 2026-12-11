import type { APIRoute } from 'astro';
import { SITE_NAME, absUrl } from '../lib/site';

export const GET: APIRoute = () =>
  new Response(
    [
      `# ${SITE_NAME}`,
      `# A Markdown version of the page is at ${absUrl('/index.md')}`,
      `# A guide for LLM clients is at ${absUrl('/llms.txt')}`,
      `# A Markdown site map is at ${absUrl('/sitemap.md')}`,
      'User-agent: *',
      'Allow: /',
      '',
      `Sitemap: ${absUrl('/sitemap.xml')}`,
      '',
    ].join('\n'),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );

/**
 * The Markdown version of the page (/index.md) and /llms.txt, built from the same data as the HTML.
 */
import { CATEGORIES, CHECKED, FREE_LABELS, JOB_CATEGORIES, VIEW_LABELS, jobTools, publishedTools, toolsIn, type Tool } from '../data/tools';
import { CONTACT_EMAIL, LOCALE, REPO_URL, SITE_NAME, SITE_TAGLINE, SQUIDMAPS_URL, absUrl } from './site';

const cell = (s: string) => s.replace(/\s+/g, ' ').replace(/\|/g, '\\|').trim();

const freeText = (t: Tool) => (t.free ? `${FREE_LABELS[t.free]}${t.freeNote ? ` (${t.freeNote})` : ''}` : 'Not listed; see site');

export const DESCRIPTION = `A neutral cheat sheet of ${publishedTools().length} general-purpose, no-code web map makers, from design-first map makers to map app builders and newsroom tools, with free plans and starting prices, plus ${jobTools().length} specialized tools, like store locators and spreadsheet-to-pins.`;

export function homeMarkdown(): string {
  const lines = [
    `# ${SITE_NAME}: ${SITE_TAGLINE}`,
    '',
    `- Canonical page: ${absUrl('/')}`,
    `- Language: ${LOCALE}`,
    `- Purpose: ${DESCRIPTION}`,
    `- Prices checked: ${CHECKED.label}, from each tool's own site`,
    `- Maintained by: squidmaps (${CONTACT_EMAIL}). squidmaps is one of the tools listed.`,
    '',
    'Tools are grouped by what they are mainly for. "Map library" is the library that draws the maps, as seen on a live map from the tool; "Unknown" means we couldn\'t see one without an account. "Free tier" separates a free plan you can keep using from a time-limited free trial. Prices are the lowest paid plan the tool lists; check the tool\'s site before you buy.',
    '',
  ];
  for (const c of CATEGORIES) {
    const tools = toolsIn(c.id);
    if (!tools.length) continue;
    lines.push(`## ${c.name}`, '', c.blurb, '', '| Tool | What it\'s for | Free tier | Paid from | Map library | Features |', '| --- | --- | --- | --- | --- | --- |');
    for (const t of tools)
      lines.push(`| [${cell(t.name)}](${t.url}) | ${cell(t.blurb)} | ${cell(freeText(t))} | ${cell(t.paid ?? '—')} | ${cell(t.renderer?.join(' or ') ?? 'Unknown')} | ${cell([t.views ? VIEW_LABELS[t.views] : null, ...(t.tags ?? [])].filter(Boolean).join(', '))} |`);
    lines.push('');
  }
  lines.push(
    '## Specialized tools',
    '',
    'Each of these does one specific job well, like a store locator or editing map data, but they aren\'t general-purpose map makers.',
    '',
  );
  for (const c of JOB_CATEGORIES) {
    const tools = toolsIn(c.id);
    if (!tools.length) continue;
    lines.push(`### ${c.name}`, '', c.blurb, '');
    for (const t of tools) lines.push(`- [${cell(t.name)}](${t.url}): ${cell(t.blurb)} Free tier: ${cell(freeText(t))}.${t.paid ? ` Paid from: ${cell(t.paid)}.` : ''}`);
    lines.push('');
  }
  lines.push(
    '## Corrections',
    '',
    `Something out of date or missing? Email ${CONTACT_EMAIL}. The list is open source: ${REPO_URL}.`,
    '',
  );
  return lines.join('\n');
}

export function llmsTxt(): string {
  return [
    `# ${SITE_NAME}`,
    '',
    `> ${DESCRIPTION} Maintained by squidmaps, which is also one of the tools listed.`,
    '',
    `Each tool has its category, a one-line description, whether it has a free plan or trial, its lowest paid price (checked ${CHECKED.label}) and its main features. Prices change; cite the tool's own site for anything current.`,
    '',
    '## Primary resources',
    '',
    `- [The cheat sheet as Markdown](${absUrl('/index.md')}): every tool in tables, grouped by category`,
    `- [The cheat sheet](${absUrl('/')}): the same content as cards`,
    '',
    '## Optional',
    '',
    `- [squidmaps](${SQUIDMAPS_URL}): the map maker that publishes this list`,
    `- [Source code and data](${REPO_URL})`,
    '',
  ].join('\n');
}

/**
 * Types, labels and helpers for the cheat sheet's data. The data itself lives in tools.json: edit it
 * with the local editor (`npm run edit`) or by hand. It's the single source for the HTML page,
 * /index.md, /llms.txt and the JSON-LD.
 *
 * Keep entries neutral and factual: say what the tool is for and what it costs, from its own site.
 * Leave a field out rather than guess. A tool with `url: null` is skipped at build time (we haven't
 * confirmed its website yet).
 */
import data from './tools.json';

export type CategoryId = string;

export interface Category {
  id: CategoryId;
  name: string;
  /** One line under the section heading */
  blurb: string;
  /** Card face color; white text must meet WCAG AA on it */
  color: string;
  /**
   * grid: general-purpose map makers that pass the test in CLAUDE.md, shown as flip cards.
   * list: specialized tools that do one job, shown in the compact "Specialized tools" list below the grid.
   */
  tier: 'grid' | 'list';
}

const ALL_CATEGORIES = data.categories as Category[];
/** Main-grid categories. */
export const CATEGORIES = ALL_CATEGORIES.filter((c) => c.tier === 'grid');
/** Specialized categories, for the list below the grid. */
export const JOB_CATEGORIES = ALL_CATEGORIES.filter((c) => c.tier === 'list');

/**
 * How you can use a tool without paying:
 * - free:     everything is free, with no paid plans
 * - freemium: a free plan you can keep using, alongside paid plans
 * - trial:    paid only, after a time-limited free trial
 * - none:     paid only, no trial
 * Leave `free` out when the tool's site doesn't say.
 */
export type FreeKind = 'free' | 'freemium' | 'trial' | 'none';

/** Long labels, for the card back and the Markdown table. */
export const FREE_LABELS: Record<FreeKind, string> = {
  free: 'Completely free',
  freemium: 'Free plan',
  trial: 'Trial only, no free plan',
  none: 'Paid only, no trial',
};

/** Short labels, for the card-front badge and the filter. */
export const FREE_BADGES: Record<FreeKind, string> = {
  free: '100% free',
  freemium: 'Free plan',
  trial: 'Free trial',
  none: 'Paid only',
};

export interface Tool {
  id: string;
  name: string;
  url: string | null;
  category: CategoryId;
  /** One or two sentences: what it does and who it's for */
  blurb: string;
  free?: FreeKind;
  /** Detail on the free plan or trial, e.g. "3 maps, 2 layers each" */
  freeNote?: string;
  /** Lowest paid price, as the tool lists it */
  paid?: string;
  tags?: string[];
  /**
   * Whether published maps have a cap on views or visitors (on any plan, or with overage charges).
   * Only set it when the tool's site says so; leave it out when unknown.
   */
  views?: ViewPolicy;
  /**
   * The map library that draws its maps, as seen on a live map (the library's own CSS classes in the
   * page). Found with scripts/detect-renderers.mjs; leave it out when no live map was found.
   */
  renderer?: Renderer[];
  /** squidmaps' own entry: highlighted and disclosed */
  ours?: boolean;
}

export const RENDERERS = ['Google Maps', 'Mapbox', 'MapLibre', 'Leaflet', 'OpenLayers'] as const;
export type Renderer = (typeof RENDERERS)[number];

export type ViewPolicy = 'unlimited' | 'limited';

export const VIEW_LABELS: Record<ViewPolicy, string> = {
  unlimited: 'No view limits',
  limited: 'View limits',
};

/** When prices and plans were last checked against each tool's site. */
export const CHECKED: { iso: string; label: string } = data.checked;

export const TOOLS = data.tools as Tool[];

type Published = Tool & { url: string };
const isPublished = (t: Tool): t is Published => t.url !== null;
const gridIds = new Set(CATEGORIES.map((c) => c.id));

/** Main-grid tools with a confirmed website, in page order. */
export const publishedTools = () => TOOLS.filter(isPublished).filter((t) => gridIds.has(t.category));

/** Published tools in one category (grid or list). */
export const toolsIn = (category: CategoryId) => TOOLS.filter(isPublished).filter((t) => t.category === category);

/** Published specialized tools. */
export const jobTools = () => TOOLS.filter(isPublished).filter((t) => !gridIds.has(t.category));

export const categoryById = (id: CategoryId) => ALL_CATEGORIES.find((c) => c.id === id)!;

/** Two-letter monogram for a card face, e.g. "Google My Maps" → "GM", "uMap" → "uM". */
export const monogram = (name: string) => {
  const words = name.replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/).filter(Boolean);
  if (words.length > 1) return (words[0][0] + words[1][0]).toUpperCase();
  const w = words[0] ?? name;
  return w[0].toUpperCase() + (w[1] ?? '');
};

/** Host name without www, for display. */
export const hostOf = (url: string) => new URL(url).hostname.replace(/^www\./, '');

export const SITE_NAME = 'Map Builder Cheat Sheet';
export const SITE_TAGLINE = 'Every web map maker, on one page';
export const REPO_URL = 'https://github.com/squidmaps-io/map-builder-cheatsheet';
export const CONTACT_EMAIL = 'support@squidmaps.io';
export const CONTACT_URL = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Map Builder Cheat Sheet')}`;
export const SQUIDMAPS_HOME = 'https://squidmaps.io/';
export const SQUIDMAPS_URL = 'https://squidmaps.io/?utm_source=mapbuilder-cheatsheet';
export const SQUIDMAPS_TOOLS_URL = 'https://squidmaps.io/tools?utm_source=mapbuilder-cheatsheet';
export const LOCALE = 'en';

/** Prefix a site-relative path with the configured base path. */
export const withBase = (p: string) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${p.replace(/^\//, '')}`;

/** Absolute URL for a site-relative path, using the configured site origin and base path. */
export const absUrl = (p: string) => new URL(withBase(p), import.meta.env.SITE).href;

/**
 * Schema.org JSON-LD. Everything here mirrors what's visible on the page.
 */
import { CATEGORIES, CHECKED, JOB_CATEGORIES, categoryById, publishedTools, toolsIn, type Tool } from '../data/tools';
import { CONTACT_EMAIL, LOCALE, SITE_NAME, SQUIDMAPS_HOME, absUrl } from './site';

const ORG_ID = `${SQUIDMAPS_HOME}#organization`;

/** One tool, with only facts shown on the page. A zero-price offer only for tools you can use free. */
const app = (t: Tool & { url: string }) => ({
  '@type': 'SoftwareApplication',
  name: t.name,
  url: t.url,
  description: t.blurb,
  applicationCategory: 'DesignApplication',
  applicationSubCategory: categoryById(t.category).name,
  operatingSystem: 'Web',
  ...(t.tags?.length ? { featureList: t.tags.join(', ') } : {}),
  ...(t.free === 'free' || t.free === 'freemium' ? { offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } } : {}),
});

const toolList = (anchor: string, name: string, tools: (Tool & { url: string })[]) => ({
  '@type': 'ItemList',
  '@id': `${absUrl('/')}${anchor}`,
  name,
  numberOfItems: tools.length,
  itemListElement: tools.map((t, i) => ({ '@type': 'ListItem', position: i + 1, item: app(t) })),
});

export function homeJsonLd(description: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': ORG_ID,
        name: 'squidmaps',
        url: SQUIDMAPS_HOME,
        logo: { '@type': 'ImageObject', url: absUrl('/brand/squidmaps-mascot.png') },
        email: CONTACT_EMAIL,
      },
      {
        '@type': 'WebSite',
        '@id': `${absUrl('/')}#website`,
        url: absUrl('/'),
        name: SITE_NAME,
        description,
        inLanguage: LOCALE,
        publisher: { '@id': ORG_ID },
      },
      {
        '@type': 'CollectionPage',
        '@id': `${absUrl('/')}#webpage`,
        url: absUrl('/'),
        name: SITE_NAME,
        description,
        inLanguage: LOCALE,
        isPartOf: { '@id': `${absUrl('/')}#website` },
        publisher: { '@id': ORG_ID },
        dateModified: CHECKED.iso,
        mainEntity: [
          toolList('#general-purpose', 'General-purpose web map makers', CATEGORIES.flatMap((c) => toolsIn(c.id))),
          toolList('#specialized', 'Specialized map tools', JOB_CATEGORIES.flatMap((c) => toolsIn(c.id))),
        ],
      },
    ],
  };
}

/** Serialize for a <script type="application/ld+json"> tag without allowing "</script>" breakouts. */
export const jsonLdString = (data: object) => JSON.stringify(data).replace(/</g, '\\u003c');

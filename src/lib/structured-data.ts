/**
 * Schema.org JSON-LD. Everything here mirrors what's visible on the page.
 */
import { CATEGORIES, publishedTools, toolsIn } from '../data/tools';
import { CONTACT_EMAIL, LOCALE, SITE_NAME, SQUIDMAPS_HOME, absUrl } from './site';

const ORG_ID = `${SQUIDMAPS_HOME}#organization`;

export function homeJsonLd(description: string) {
  const tools = publishedTools();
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
        mainEntity: {
          '@type': 'ItemList',
          name: 'Web map-making tools',
          numberOfItems: tools.length,
          itemListElement: CATEGORIES.flatMap((c) => toolsIn(c.id))
            .map((t, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              item: {
                '@type': 'SoftwareApplication',
                name: t.name,
                url: t.url,
                description: t.blurb,
                applicationCategory: 'DesignApplication',
                operatingSystem: 'Web',
              },
            })),
        },
      },
    ],
  };
}

/** Serialize for a <script type="application/ld+json"> tag without allowing "</script>" breakouts. */
export const jsonLdString = (data: object) => JSON.stringify(data).replace(/</g, '\\u003c');

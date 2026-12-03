/**
 * Public origin used for canonical URLs, Open Graph, robots.txt and sitemap.xml.
 * NEXT_PUBLIC_APP_URL is inlined at build time; the fallback is the current Railway domain.
 * Update both when a custom domain is attached.
 */
const fromEnv = process.env.NEXT_PUBLIC_APP_URL;
export const SITE_URL = (fromEnv && !fromEnv.includes('localhost') ? fromEnv : 'https://web-production-41f16.up.railway.app').replace(/\/$/, '');
export const SITE_NAME = 'NimbusWatch';
export const OG_IMAGE = { url: '/og.jpg', width: 1200, height: 630, alt: 'NimbusWatch: one calm screen for the places you care about.' };
export const SITE_DESCRIPTION =
  'One calm dashboard for weather, wildfire, earthquake, air-quality and official-alert status at the places you care about. Every fact is sourced from NWS, NASA FIRMS, USGS and AirNow.';

/** Canonical URL plus Open Graph for a public, indexable page. */
export function publicPageMetadata(path: string, title: string, description: string = SITE_DESCRIPTION) {
  const url = path === '/' ? SITE_URL : `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: 'website' as const, siteName: SITE_NAME, url, title, description, images: [OG_IMAGE] },
  };
}

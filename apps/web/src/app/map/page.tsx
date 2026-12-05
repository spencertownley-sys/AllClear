import type { Metadata } from 'next';
import { preload } from 'react-dom';
import { getOptionalUser } from '@/lib/supabase/server';
import { LiveMap } from '@/components/map/live-map';
import { initialTileUrls } from '@/components/map/tiles';
import { PageHeader } from '@/components/ui/page-header';
import { publicPageMetadata } from '@/lib/site';

export const metadata: Metadata = publicPageMetadata('/map', 'Live map', 'Live map of current earthquakes, wildfires and fire perimeters, tropical storms and smoke plumes, from USGS, NASA FIRMS, NIFC, the National Hurricane Center and NOAA.');

export default async function MapPage() {
  const user = await getOptionalUser();
  // The centre street tiles are the Largest Contentful Paint; start them with the HTML, not after Leaflet loads.
  // (A viewer who saved another basemap skips these two small tiles; the map itself is unchanged.)
  for (const href of initialTileUrls()) preload(href, { as: 'image', fetchPriority: 'high' });
  return (
    <>
      <PageHeader
        title="Live hazard map"
        description="Active satellite fire detections, named incidents and recent earthquakes across the US. No account needed."
      />
      <LiveMap loggedIn={Boolean(user)} />
    </>
  );
}

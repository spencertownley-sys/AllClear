import type { Metadata } from 'next';
import { getOptionalUser } from '@/lib/supabase/server';
import { LiveMap } from '@/components/map/live-map';
import { PageHeader } from '@/components/ui/page-header';
import { publicPageMetadata } from '@/lib/site';

export const metadata: Metadata = publicPageMetadata('/map', 'Live map', 'Live map of current earthquakes, wildfires and fire perimeters, tropical storms and smoke plumes, from USGS, NASA FIRMS, NIFC, the National Hurricane Center and NOAA.');

export default async function MapPage() {
  const user = await getOptionalUser();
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

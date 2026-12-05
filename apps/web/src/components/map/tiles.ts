import { BASEMAPS, type BasemapId } from './basemaps';

/** Initial view of the national map and the landing-page teaser (CONUS). */
export const US_CENTER: [number, number] = [39.5, -98.35];
export const US_ZOOM = 4;

/** Web Mercator tile coordinates (fractional) of a point at a zoom level, as Leaflet computes them. */
export function tileCoords(lat: number, lng: number, zoom: number): { x: number; y: number } {
  const n = 2 ** zoom;
  const rad = (lat * Math.PI) / 180;
  return {
    x: ((lng + 180) / 360) * n,
    y: ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n,
  };
}

/**
 * The basemap tiles that are on screen at any map size for a map centred on `center`: the tile under
 * the centre point plus its vertical neighbour on the nearer side. One of these is the page's Largest
 * Contentful Paint on / and /map, but Leaflet only requests tiles after its own chunk has loaded and run;
 * preloading them from the HTML lets the download start with the page instead.
 */
export function initialTileUrls(center: [number, number] = US_CENTER, zoom: number = US_ZOOM, basemap: BasemapId = 'street'): string[] {
  const { x, y } = tileCoords(center[0], center[1], zoom);
  const tx = Math.floor(x);
  const ty = Math.floor(y);
  const neighbour = y - ty < 0.5 ? ty - 1 : ty + 1;
  const url = (row: number) =>
    BASEMAPS[basemap].url.replace('{z}', String(zoom)).replace('{x}', String(tx)).replace('{y}', String(row));
  const rows = neighbour >= 0 && neighbour < 2 ** zoom ? [ty, neighbour] : [ty];
  return rows.map(url);
}

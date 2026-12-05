import { describe, expect, it } from 'vitest';
import { initialTileUrls, tileCoords, US_CENTER, US_ZOOM } from './tiles';

describe('tileCoords', () => {
  it('maps the origin and the antimeridian like Web Mercator', () => {
    expect(tileCoords(0, 0, 1)).toEqual({ x: 1, y: 1 });
    expect(tileCoords(0, -180, 3).x).toBe(0);
  });

  it('places the CONUS centre in column 3, just below the top of row 6 at zoom 4', () => {
    const { x, y } = tileCoords(US_CENTER[0], US_CENTER[1], US_ZOOM);
    expect(Math.floor(x)).toBe(3);
    expect(Math.floor(y)).toBe(6);
    expect(y - 6).toBeLessThan(0.5);
  });
});

describe('initialTileUrls', () => {
  it('returns the centre tile and its nearer vertical neighbour (the tiles Leaflet paints first)', () => {
    // Matches the LCP elements Lighthouse reported on / (4/3/6) and /map (4/3/5).
    expect(initialTileUrls()).toEqual(['https://tile.openstreetmap.org/4/3/6.png', 'https://tile.openstreetmap.org/4/3/5.png']);
  });

  it('picks the lower neighbour when the centre sits in the bottom half of its tile', () => {
    // lat 34 at zoom 4 is y ~ 6.39 (top half of row 6); lat 30 is y ~ 6.60 (bottom half).
    expect(initialTileUrls([34, -98.35], 4)[1]).toBe('https://tile.openstreetmap.org/4/3/5.png');
    expect(initialTileUrls([30, -98.35], 4)).toEqual(['https://tile.openstreetmap.org/4/3/6.png', 'https://tile.openstreetmap.org/4/3/7.png']);
  });

  it('uses the basemap URL template (USGS is z/y/x)', () => {
    expect(initialTileUrls(US_CENTER, US_ZOOM, 'topo')[0]).toBe(
      'https://basemap.nationalmap.gov/arcgis/rest/services/USGSTopo/MapServer/tile/4/6/3',
    );
  });

  it('does not return rows outside the world', () => {
    expect(initialTileUrls([0.1, 0], 0)).toEqual(['https://tile.openstreetmap.org/0/0/0.png']);
  });
});

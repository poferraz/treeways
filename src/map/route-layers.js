const line = () => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [] } });

export const ROUTE_LAYER_PALETTE = Object.freeze({
  daylight: Object.freeze({ accent: '#82487e', halo: '#fcfcfe', ink: '#fbfbfe' }),
  dusk: Object.freeze({ accent: '#ca8cc4', halo: '#0e131c', ink: '#081225' })
});

function paletteFor(theme) {
  return ROUTE_LAYER_PALETTE[theme] ?? ROUTE_LAYER_PALETTE.daylight;
}

export function addRouteLayers(map, theme = 'daylight') {
  const p = paletteFor(theme);
  map.addSource('route', { type: 'geojson', data: line() });
  map.addSource('route-stops', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  map.addLayer({
    id: 'route-line',
    type: 'line',
    source: 'route',
    paint: {
      'line-color': p.accent,
      'line-width': 5,
      'line-opacity': 0.92,
      'line-dasharray': [2, 1.4]
    }
  });
  map.addLayer({
    id: 'route-stops',
    type: 'circle',
    source: 'route-stops',
    paint: {
      'circle-color': p.accent,
      'circle-radius': 13,
      'circle-stroke-color': p.halo,
      'circle-stroke-width': 2
    }
  });
  map.addLayer({
    id: 'route-stop-labels',
    type: 'symbol',
    source: 'route-stops',
    layout: {
      'text-field': ['to-string', ['get', 'index']],
      'text-size': 12,
      'text-allow-overlap': true
    },
    paint: {
      'text-color': p.ink
    }
  });
}

export function applyRouteLayerTheme(map, theme = 'daylight') {
  const p = paletteFor(theme);
  if (map.getLayer?.('route-line')) {
    map.setPaintProperty('route-line', 'line-color', p.accent);
  }
  if (map.getLayer?.('route-stops')) {
    map.setPaintProperty('route-stops', 'circle-color', p.accent);
    map.setPaintProperty('route-stops', 'circle-stroke-color', p.halo);
  }
  if (map.getLayer?.('route-stop-labels')) {
    map.setPaintProperty('route-stop-labels', 'text-color', p.ink);
  }
}

export function setRouteData(map, routeData) {
  const geometry = routeData?.geometry ?? null;
  const stops = routeData?.stops ?? [];
  const isReviewed = routeData?.origin === 'reviewed';
  if (map.getLayer?.('route-line') && map.setPaintProperty) {
    map.setPaintProperty('route-line', 'line-dasharray', isReviewed ? [1, 0] : [2, 1.4]);
  }
  map.getSource('route')?.setData(geometry ? { type: 'Feature', properties: {}, geometry } : line());
  map.getSource('route-stops')?.setData({
    type: 'FeatureCollection',
    features: stops.map((stop, index) => ({
      type: 'Feature',
      properties: { id: stop.id, index: index + 1 },
      geometry: { type: 'Point', coordinates: [Number(stop.anchor.longitude), Number(stop.anchor.latitude)] }
    }))
  });
}

import { describe, expect, it, vi } from 'vitest';
import { addRouteLayers, setRouteData } from '../src/map/route-layers.js';

describe('trail route map data', () => {
  it('uses Gate 3 Pantone route accent and numbered stop labels', () => {
    const map = { addSource: vi.fn(), addLayer: vi.fn() };
    addRouteLayers(map);
    const lineLayer = map.addLayer.mock.calls.find(([layer]) => layer.id === 'route-line')[0];
    const stopLayer = map.addLayer.mock.calls.find(([layer]) => layer.id === 'route-stops')[0];
    const labelLayer = map.addLayer.mock.calls.find(([layer]) => layer.id === 'route-stop-labels')[0];
    expect(lineLayer.paint['line-color']).toBe('#82487e');
    expect(stopLayer.paint['circle-color']).toBe('#82487e');
    expect(labelLayer.paint['text-color']).toBe('#fbfbfe');
  });

  it('draws the routed geometry but marks only semantic cluster stops', () => {
    const routeSource = { setData: vi.fn() };
    const stopSource = { setData: vi.fn() };
    const setPaintProperty = vi.fn();
    const map = {
      getSource: id => id === 'route' ? routeSource : stopSource,
      getLayer: () => true,
      setPaintProperty
    };
    const geometry = { type: 'LineString', coordinates: [[-123.12, 49.25], [-123.115, 49.255], [-123.11, 49.26]] };
    const stops = [
      { id: 'area-a', anchor: { longitude: -123.12, latitude: 49.25 } },
      { id: 'area-b', anchor: { longitude: -123.11, latitude: 49.26 } }
    ];

    setRouteData(map, { origin: 'reviewed', geometry, stops });

    expect(setPaintProperty).toHaveBeenCalledWith('route-line', 'line-dasharray', [1, 0]);
    expect(routeSource.setData).toHaveBeenCalledWith({ type: 'Feature', properties: {}, geometry });
    const stopData = stopSource.setData.mock.calls[0][0];
    expect(stopData.features).toHaveLength(2);
    expect(stopData.features.map(feature => feature.properties)).toEqual([
      { id: 'area-a', index: 1 },
      { id: 'area-b', index: 2 }
    ]);
  });
});

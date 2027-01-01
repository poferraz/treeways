import { LngLatBounds, Map as MapLibreMap, Marker, setWorkerUrl } from 'maplibre-gl';
import mapWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { VANCOUVER_CENTER } from '../domain/location.js';
import { DEFAULT_STYLE } from './map-style.js';
import { addTreeLayers, applyTreeLayerTheme, setTreeDataWhenReady } from './tree-layers.js';
import { addRouteLayers, applyRouteLayerTheme, setRouteData } from './route-layers.js';

setWorkerUrl(mapWorkerUrl);

export class MapController {
  constructor(container, { onSelect, onMove, onStopSelect, theme = 'daylight' } = {}) {
    this.theme = theme;
    this.map = new MapLibreMap({
      container,
      style: DEFAULT_STYLE,
      center: [VANCOUVER_CENTER.longitude, VANCOUVER_CENTER.latitude],
      zoom: 12,
      canvasContextAttributes: { antialias: false, preserveDrawingBuffer: false }
    });
    this.selectedId = null;
    this.locationMarker = null;
    this.isContextLost = false;
    this.canvas = this.map.getCanvas?.() ?? null;
    this.handleContextLost = event => {
      event.preventDefault();
      this.isContextLost = true;
    };
    this.handleContextRestored = () => {
      this.isContextLost = false;
      this.map.resize();
      this.map.triggerRepaint?.();
    };
    this.canvas?.addEventListener?.('webglcontextlost', this.handleContextLost);
    this.canvas?.addEventListener?.('webglcontextrestored', this.handleContextRestored);
    this.map.on('load', () => {
      addTreeLayers(this.map, this.theme);
      addRouteLayers(this.map, this.theme);
      this.map.on('click', 'trees-hit-area', event => {
        const feature = closestFeature(this.map, event);
        if (feature?.properties?.id != null) onSelect?.(feature.properties.id);
      });
      this.map.on('click', 'route-stops', event => {
        const feature = event.features?.[0];
        if (feature?.properties?.id != null) onStopSelect?.(String(feature.properties.id));
      });
      this.map.on('click', 'trees-clusters', async event => {
        const feature = event.features?.[0];
        const clusterId = Number(feature?.properties?.cluster_id);
        const coordinates = feature?.geometry?.type === 'Point' ? feature.geometry.coordinates : null;
        if (!coordinates || !Number.isFinite(clusterId)) return;
        /** @type {import('maplibre-gl').GeoJSONSource} */
        const source = this.map.getSource('trees');
        const zoom = await source.getClusterExpansionZoom(clusterId);
        this.map.easeTo({ center: coordinates, zoom, duration: reducedMotion() ? 0 : 320 });
      });
      for (const layer of ['trees-hit-area', 'trees-clusters', 'route-stops']) {
        this.map.on('mouseenter', layer, () => this.map.getCanvas().style.cursor = 'pointer');
        this.map.on('mouseleave', layer, () => this.map.getCanvas().style.cursor = '');
      }
      this.map.on('moveend', () => onMove?.(this.getCenter()));
    });
  }

  setTheme(theme) {
    this.theme = theme;
    if (this.isContextLost) return;
    applyTreeLayerTheme(this.map, theme);
    applyRouteLayerTheme(this.map, theme);
  }

  setTrees(trees) {
    if (this.isContextLost) return;
    setTreeDataWhenReady(this.map, trees);
  }

  select(id) {
    if (this.isContextLost || !this.map.getSource('trees')) return;
    if (this.selectedId) this.map.setFeatureState({ source: 'trees', id: this.selectedId }, { selected: false });
    this.selectedId = id;
    if (id) this.map.setFeatureState({ source: 'trees', id }, { selected: true });
  }

  getCenter() {
    const center = this.map.getCenter();
    return { latitude: center.lat, longitude: center.lng };
  }

  setLocation(location) {
    this.locationMarker?.remove();
    this.locationMarker = null;
    if (!location) return;
    const marker = document.createElement('div');
    marker.className = 'user-location-marker';
    marker.setAttribute('aria-label', 'Your location');
    this.locationMarker = new Marker({ element: marker })
      .setLngLat([location.longitude, location.latitude])
      .addTo(this.map);
    this.map.easeTo({ center: [location.longitude, location.latitude], duration: reducedMotion() ? 0 : 500 });
  }

  setRoute(routeData) {
    setRouteData(this.map, routeData);
  }

  showWalkPlan(walkPlan) {
    this.showTrail(walkPlan.geometry, walkPlan.stops, walkPlan.origin);
  }

  showTrail(geometry, stops, origin = undefined) {
    const update = () => {
      setRouteData(this.map, { geometry, stops, origin });
      const coordinates = geometry?.coordinates ?? [];
      if (coordinates.length < 2) return;
      const bounds = coordinates.slice(1).reduce(
        (value, coordinate) => value.extend(coordinate),
        new LngLatBounds(coordinates[0], coordinates[0])
      );
      this.map.fitBounds(bounds, { padding: { top: 88, right: 48, bottom: 260, left: 48 }, duration: reducedMotion() ? 0 : 450 });
    };
    if (this.map.getSource('route')) update();
    else this.map.once('load', update);
  }

  dispose() {
    this.canvas?.removeEventListener?.('webglcontextlost', this.handleContextLost);
    this.canvas?.removeEventListener?.('webglcontextrestored', this.handleContextRestored);
    this.locationMarker?.remove();
    this.map.remove();
  }
}

function closestFeature(map, event) {
  const features = event.features ?? [];
  if (features.length <= 1) return features[0];
  return features.reduce((best, candidate) => {
    const a = map.project(best.geometry.coordinates);
    const b = map.project(candidate.geometry.coordinates);
    const distA = Math.hypot(a.x - event.point.x, a.y - event.point.y);
    const distB = Math.hypot(b.x - event.point.x, b.y - event.point.y);
    return distB < distA ? candidate : best;
  });
}

function reducedMotion() {
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const EMPTY = { type: 'FeatureCollection', features: [] };

export const TREE_LAYER_PALETTE = Object.freeze({
  daylight: Object.freeze({ flower: '#944e73', fruit: '#b22e4e', both: '#885284', large: '#4b5b7a', other: '#156464', halo: '#fcfcfe', focus: '#20637d', clusterInk: '#fbfbfe' }),
  dusk: Object.freeze({ flower: '#d49cb7', fruit: '#f28293', both: '#cd92c8', large: '#97a8c9', other: '#95cdcc', halo: '#0e131c', focus: '#95cdcc', clusterInk: '#081225' })
});

const paletteFor = theme => TREE_LAYER_PALETTE[theme] ?? TREE_LAYER_PALETTE.daylight;
const isSelected = ['boolean', ['feature-state', 'selected'], false];

function clusterColorExpr(p) {
  return [
    'case',
    ['all', ['>', ['get', 'both_count'], 0], ['>=', ['get', 'both_count'], ['get', 'flower_count']], ['>=', ['get', 'both_count'], ['get', 'fruit_count']], ['>=', ['get', 'both_count'], ['get', 'large_count']], ['>=', ['get', 'both_count'], ['get', 'other_count']]], p.both,
    ['all', ['>', ['get', 'flower_count'], 0], ['>=', ['get', 'flower_count'], ['get', 'fruit_count']], ['>=', ['get', 'flower_count'], ['get', 'large_count']], ['>=', ['get', 'flower_count'], ['get', 'other_count']]], p.flower,
    ['all', ['>', ['get', 'fruit_count'], 0], ['>=', ['get', 'fruit_count'], ['get', 'large_count']], ['>=', ['get', 'fruit_count'], ['get', 'other_count']]], p.fruit,
    ['all', ['>', ['get', 'large_count'], 0], ['>=', ['get', 'large_count'], ['get', 'other_count']]], p.large,
    p.other
  ];
}

const pointColorExpr = p => ['match', ['get', 'type'], 'flower', p.flower, 'fruit', p.fruit, 'both', p.both, 'large', p.large, p.other];
const strokeColorExpr = p => ['case', isSelected, p.focus, p.halo];

export function addTreeLayers(map, theme = 'daylight') {
  const p = paletteFor(theme);
  map.addSource('trees', {
    type: 'geojson',
    data: EMPTY,
    cluster: true,
    clusterMaxZoom: 13,
    clusterRadius: 34,
    clusterProperties: {
      flower_count: ['+', ['case', ['==', ['get', 'type'], 'flower'], 1, 0]],
      fruit_count: ['+', ['case', ['==', ['get', 'type'], 'fruit'], 1, 0]],
      both_count: ['+', ['case', ['==', ['get', 'type'], 'both'], 1, 0]],
      large_count: ['+', ['case', ['==', ['get', 'type'], 'large'], 1, 0]],
      other_count: ['+', ['case', ['==', ['get', 'type'], 'other'], 1, 0]]
    }
  });

  map.addLayer({
    id: 'trees-clusters',
    type: 'circle',
    source: 'trees',
    filter: ['has', 'point_count'],
    paint: {
      'circle-color': clusterColorExpr(p),
      'circle-radius': ['step', ['get', 'point_count'], 17, 50, 22, 250, 28],
      'circle-stroke-width': 2,
      'circle-stroke-color': p.halo
    }
  });

  map.addLayer({
    id: 'trees-cluster-count',
    type: 'symbol',
    source: 'trees',
    filter: ['has', 'point_count'],
    layout: {
      'text-field': ['get', 'point_count_abbreviated'],
      'text-size': 12
    },
    paint: {
      'text-color': p.clusterInk
    }
  });

  map.addLayer({
    id: 'trees-hit-area',
    type: 'circle',
    source: 'trees',
    filter: ['!', ['has', 'point_count']],
    paint: {
      'circle-radius': 22,
      'circle-color': 'rgba(0, 0, 0, 0.01)'
    }
  });

  map.addLayer({
    id: 'trees-points',
    type: 'circle',
    source: 'trees',
    filter: ['!', ['has', 'point_count']],
    paint: {
      'circle-radius': ['case', isSelected, 10, 6.5],
      'circle-color': pointColorExpr(p),
      'circle-stroke-color': strokeColorExpr(p),
      'circle-stroke-width': ['case', isSelected, 3, 1.5]
    }
  });
}

export function applyTreeLayerTheme(map, theme = 'daylight') {
  const p = paletteFor(theme);
  if (map.getLayer?.('trees-clusters')) {
    map.setPaintProperty('trees-clusters', 'circle-color', clusterColorExpr(p));
    map.setPaintProperty('trees-clusters', 'circle-stroke-color', p.halo);
  }
  if (map.getLayer?.('trees-cluster-count')) map.setPaintProperty('trees-cluster-count', 'text-color', p.clusterInk);
  if (map.getLayer?.('trees-points')) {
    map.setPaintProperty('trees-points', 'circle-color', pointColorExpr(p));
    map.setPaintProperty('trees-points', 'circle-stroke-color', strokeColorExpr(p));
  }
}

export function setTreeData(map, features) {
  map.getSource('trees')?.setData({ type: 'FeatureCollection', features });
}

export function setTreeDataWhenReady(map, features) {
  if (map.getSource('trees')) {
    setTreeData(map, features);
    return;
  }
  map.once('load', () => setTreeData(map, features));
}

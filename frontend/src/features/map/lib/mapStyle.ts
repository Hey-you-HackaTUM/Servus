import type { StyleSpecification } from 'maplibre-gl'

// OpenStreetMap data as vector tiles from OpenFreeMap (free, no API key), styled in our palette.
// The page around the map is yellow, so the map leans blue: white land, blue water, bluish main roads,
// cool grey parks, railway stations as blue dots, ink labels. Schema: OpenMapTiles.
//
// Everything the map fetches from elsewhere is named in this file: the tiles and the letter shapes for
// the labels, both from tiles.openfreemap.org.

const INK_LABEL = 'rgba(21, 23, 30, 0.6)'
const INK_SOFT = 'rgba(21, 23, 30, 0.42)'
const BLUE = '#3355b3'
const WATER = '#c5d1ef' // #3355B3 at ~28 % on white
const WATER_LINE = '#b1c1ea'
const PARK = '#eef1f6' // cool grey, so green spaces read without adding yellow
const BUILDING = '#e9ecf2'
const ROAD_MAJOR = '#c9d4f0' // bluish main roads
const ROAD_MID = '#dbe2f3'
const ROAD_MINOR = '#e9ebf0'
const RAIL = '#bcc6dc'
const BORDER = '#aab6d6'

// a place goes by the name people there use; where that is not in Latin letters, by its Latin spelling
const NAME = ['coalesce', ['get', 'name:latin'], ['get', 'name']] as unknown as string

/** Who the map is owed to: the library that shows it, the tiles, their schema and the data. */
export const MAP_ATTRIBUTION =
  '<a href="https://leafletjs.com" target="_blank">Leaflet</a> | <a href="https://openfreemap.org" target="_blank">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/" target="_blank">OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>'

export const MAP_STYLE: StyleSpecification = {
  version: 8,
  glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
  sources: {
    omt: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' },
  },
  layers: [
    { id: 'land', type: 'background', paint: { 'background-color': '#ffffff' } },
    {
      id: 'green',
      type: 'fill',
      source: 'omt',
      'source-layer': 'landcover',
      filter: ['in', ['get', 'class'], ['literal', ['grass', 'wood']]],
      // forests around a town would speckle the overview; fade them in when zooming in
      paint: { 'fill-color': PARK, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 10, 0.4, 13, 1] },
    },
    { id: 'park', type: 'fill', source: 'omt', 'source-layer': 'park', paint: { 'fill-color': PARK } },
    {
      id: 'landuse-green',
      type: 'fill',
      source: 'omt',
      'source-layer': 'landuse',
      filter: ['in', ['get', 'class'], ['literal', ['cemetery', 'pitch', 'playground', 'stadium']]],
      paint: { 'fill-color': PARK },
    },
    { id: 'water', type: 'fill', source: 'omt', 'source-layer': 'water', paint: { 'fill-color': WATER } },
    {
      id: 'waterway',
      type: 'line',
      source: 'omt',
      'source-layer': 'waterway',
      paint: { 'line-color': WATER_LINE, 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 0.8, 16, 3] },
    },
    {
      id: 'borders',
      type: 'line',
      source: 'omt',
      'source-layer': 'boundary',
      filter: ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1]],
      paint: { 'line-color': BORDER, 'line-width': ['interpolate', ['linear'], ['zoom'], 2, 0.6, 8, 1.6] },
    },
    {
      id: 'building',
      type: 'fill',
      source: 'omt',
      'source-layer': 'building',
      minzoom: 12.5,
      paint: { 'fill-color': BUILDING, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 12.5, 0, 13.5, 1] },
    },
    {
      id: 'road-minor',
      type: 'line',
      source: 'omt',
      'source-layer': 'transportation',
      minzoom: 11.5,
      filter: ['in', ['get', 'class'], ['literal', ['tertiary', 'minor', 'service']]],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': ROAD_MINOR, 'line-width': ['interpolate', ['linear'], ['zoom'], 12, 0.5, 16, 6] },
    },
    {
      id: 'road-mid',
      type: 'line',
      source: 'omt',
      'source-layer': 'transportation',
      filter: ['in', ['get', 'class'], ['literal', ['primary', 'secondary']]],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': ROAD_MID, 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 1, 16, 9] },
    },
    {
      id: 'road-major',
      type: 'line',
      source: 'omt',
      'source-layer': 'transportation',
      filter: ['in', ['get', 'class'], ['literal', ['motorway', 'trunk']]],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': ROAD_MAJOR, 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 1.5, 16, 11] },
    },
    {
      id: 'rail',
      type: 'line',
      source: 'omt',
      'source-layer': 'transportation',
      filter: ['==', ['get', 'class'], 'rail'],
      paint: { 'line-color': RAIL, 'line-width': 1.2, 'line-dasharray': [3, 2] },
    },
    {
      id: 'stations',
      type: 'circle',
      source: 'omt',
      'source-layer': 'poi',
      minzoom: 12,
      filter: ['==', ['get', 'class'], 'rail'],
      paint: {
        'circle-color': BLUE,
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 12, 2.5, 16, 5],
        'circle-stroke-color': '#ffffff',
        'circle-stroke-width': 1.5,
      },
    },
    {
      id: 'station-names',
      type: 'symbol',
      source: 'omt',
      'source-layer': 'poi',
      minzoom: 14,
      filter: ['==', ['get', 'class'], 'rail'],
      layout: {
        'text-field': NAME,
        'text-font': ['Noto Sans Regular'],
        'text-size': 11,
        'text-offset': [0, 1.1],
        'text-anchor': 'top',
      },
      paint: { 'text-color': BLUE, 'text-halo-color': '#ffffff', 'text-halo-width': 1.5 },
    },
    {
      id: 'street-names',
      type: 'symbol',
      source: 'omt',
      'source-layer': 'transportation_name',
      minzoom: 14.5,
      layout: {
        'symbol-placement': 'line',
        'text-field': NAME,
        'text-font': ['Noto Sans Regular'],
        'text-size': 11,
      },
      paint: { 'text-color': INK_SOFT, 'text-halo-color': '#ffffff', 'text-halo-width': 1.5 },
    },
    {
      id: 'water-names',
      type: 'symbol',
      source: 'omt',
      'source-layer': 'water_name',
      minzoom: 12,
      layout: { 'text-field': NAME, 'text-font': ['Noto Sans Italic'], 'text-size': 11.5 },
      paint: { 'text-color': BLUE, 'text-halo-color': '#ffffff', 'text-halo-width': 1.2 },
    },
    {
      id: 'places-small',
      type: 'symbol',
      source: 'omt',
      'source-layer': 'place',
      minzoom: 12.5,
      filter: ['in', ['get', 'class'], ['literal', ['quarter', 'neighbourhood']]],
      layout: { 'text-field': NAME, 'text-font': ['Noto Sans Regular'], 'text-size': 11.5 },
      paint: { 'text-color': INK_SOFT, 'text-halo-color': '#ffffff', 'text-halo-width': 1.5 },
    },
    {
      id: 'places',
      type: 'symbol',
      source: 'omt',
      'source-layer': 'place',
      filter: ['in', ['get', 'class'], ['literal', ['city', 'town', 'suburb', 'village']]],
      layout: {
        'text-field': NAME,
        'text-font': ['Noto Sans Bold'],
        'text-size': ['match', ['get', 'class'], 'city', 15, 'town', 13, 12.5],
      },
      paint: { 'text-color': INK_LABEL, 'text-halo-color': '#ffffff', 'text-halo-width': 2 },
    },
    {
      id: 'countries',
      type: 'symbol',
      source: 'omt',
      'source-layer': 'place',
      maxzoom: 6,
      filter: ['==', ['get', 'class'], 'country'],
      layout: { 'text-field': NAME, 'text-font': ['Noto Sans Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 2, 11, 5, 15] },
      paint: { 'text-color': INK_LABEL, 'text-halo-color': '#ffffff', 'text-halo-width': 2 },
    },
  ],
}

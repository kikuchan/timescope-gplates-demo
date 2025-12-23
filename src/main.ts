import maplibregl from 'maplibre-gl';
import { Decimal, Timescope } from 'timescope';
import './style.css';

const prefix = '/timescope-gplates-demo';

const map = new maplibregl.Map({
  container: 'map',
  style: {
    version: 8,
    sources: {},
    layers: [],
    projection: {
      type: 'globe',
    },
  },
  center: [0, 0],
  zoom: 3,
  pitch: 0,
  bearing: 0,
  renderWorldCopies: false,
  attributionControl: {
    compact: true,
    customAttribution: ['Using <a href="https://portal.gplates.org/portal/" target="_black">GPlates</a> dataset'],
  },
});

const Ma = 10n ** 6n;
const imageCoordinates: maplibregl.Coordinates = [
  [-180, 85],
  [180, 85],
  [180, -85],
  [-180, -85],
];

function timeToMa(time: Decimal | number | null) {
  return Decimal(time ?? Decimal(Date.now() / 1000))
    .div(60 * 60 * 24 * 365.25)
    .add(1970)
    .div(Ma)
    .neg()
    .floor()
    .number();
}

function MaToTime(ma: bigint) {
  return Decimal(ma)
    .mul(Ma)
    .sub(1970)
    .mul(60 * 60 * 24 * 365.25);
}

let latest_url = '';

function setTime(time: Decimal | number | null) {
  const t = Math.min(Math.max(timeToMa(time), 0), 230);
  const source = map.getSource('earth-image-source') as maplibregl.ImageSource | undefined;
  if (!source) throw new Error('No source');

  const url = `${prefix}/images/${t}.jpg`;
  if (source.url === url) return;
  latest_url = url;

  const image = new Image();
  image.crossOrigin = 'anonymous';
  image.onload = () => {
    if (latest_url === url) {
      source.updateImage({
        url,
        coordinates: imageCoordinates,
      });
    }
  };
  image.src = url;
}

map.on('load', () => {
  map.addSource('earth-image-source', {
    type: 'image',
    url: `${prefix}/images/0.jpg`,
    coordinates: imageCoordinates,
  });
  map.addLayer({
    id: 'earth-image',
    type: 'raster',
    source: 'earth-image-source',
    paint: {
      'raster-opacity': 1,
      'raster-fade-duration': 0,
    },
  });

  setTime(null);
});

const timescope = new Timescope({
  target: '#timescope',
  style: {
    height: '100%',
  },
  time: null,
  timeRange: [MaToTime(-230n), null],
  zoom: -43,
  zoomRange: [-43, -19],
});

timescope.on('timeanimating', (e) => {
  setTime(e.value);
});

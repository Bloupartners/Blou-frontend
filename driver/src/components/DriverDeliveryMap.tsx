import { useCallback, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { DriverDelivery } from '../context/driverContextCore';

type LatLng = [number, number];

interface RouteSpec {
  path: LatLng[];
  originLabel: string;
  destLabel: string;
}

const DELIVERY_ROUTES: Record<string, RouteSpec> = {
  'del-1': {
    path: [
      [52.2165, 21.0072],
      [52.2170, 21.0094],
      [52.2174, 21.0115],
      [52.2173, 21.0138],
      [52.2168, 21.0156],
    ],
    originLabel: 'Bistro Sąsiedzkie',
    destLabel: 'DS-1 Riviera',
  },
  'del-2': {
    path: [
      [52.2134, 20.9968],
      [52.2130, 21.0005],
      [52.2116, 21.0056],
      [52.2080, 21.0066],
      [52.2044, 21.0074],
      [52.2016, 21.0076],
    ],
    originLabel: 'Mała Italia',
    destLabel: 'Wydział Zarządzania',
  },
  'del-3': {
    path: [
      [52.2232, 21.0046],
      [52.2224, 21.0056],
      [52.2216, 21.0075],
      [52.2210, 21.0090],
      [52.2206, 21.0102],
    ],
    originLabel: 'Zielony Talerz',
    destLabel: 'Biblioteka Główna',
  },
  'del-4': {
    path: [
      [52.2214, 21.0118],
      [52.2218, 21.0101],
      [52.2220, 21.0085],
      [52.2221, 21.0070],
    ],
    originLabel: 'Sushi Kampus',
    destLabel: 'Wydział MiNI',
  },
  'del-5': {
    path: [
      [52.2165, 21.0072],
      [52.2162, 21.0042],
      [52.2151, 21.0002],
      [52.2138, 20.9965],
      [52.2122, 20.9942],
    ],
    originLabel: 'Bistro Sąsiedzkie',
    destLabel: 'Akademik DS-3',
  },
};

const CAMPUS_LANDMARKS: { name: string; pos: LatLng; kind: 'kitchen' | 'campus' }[] = [
  { name: 'Zielony Talerz', pos: [52.2232, 21.0046], kind: 'kitchen' },
  { name: 'Bistro Sąsiedzkie', pos: [52.2165, 21.0072], kind: 'kitchen' },
  { name: 'Sushi Kampus', pos: [52.2214, 21.0118], kind: 'kitchen' },
  { name: 'Mała Italia', pos: [52.2134, 20.9968], kind: 'kitchen' },
  { name: 'DS-1 Riviera', pos: [52.2168, 21.0156], kind: 'campus' },
  { name: 'Biblioteka Główna', pos: [52.2206, 21.0102], kind: 'campus' },
  { name: 'Wydział MiNI', pos: [52.2221, 21.0070], kind: 'campus' },
  { name: 'Wydział Zarządzania', pos: [52.2016, 21.0076], kind: 'campus' },
  { name: 'Akademik DS-3', pos: [52.2122, 20.9942], kind: 'campus' },
];

const TRAFFIC_CORRIDORS: { label: string; coords: LatLng[] }[] = [
  {
    label: 'al. Armii Ludowej · umiarkowany ruch',
    coords: [
      [52.2175, 20.9950],
      [52.2171, 21.0062],
      [52.2169, 21.0155],
      [52.2165, 21.0235],
    ],
  },
  {
    label: 'ul. Waryńskiego · wzmożony ruch',
    coords: [
      [52.2235, 21.0168],
      [52.2192, 21.0159],
      [52.2150, 21.0152],
      [52.2110, 21.0156],
    ],
  },
  {
    label: 'ul. Koszykowa / Marszałkowska · spowolnienie',
    coords: [
      [52.2225, 21.0020],
      [52.2218, 21.0110],
      [52.2212, 21.0176],
      [52.2190, 21.0195],
    ],
  },
];

const FIT_OPTIONS: L.FitBoundsOptions = {
  paddingTopLeft: [54, 76],
  paddingBottomRight: [54, 126],
  maxZoom: 16,
};

function getRouteSpec(selected: DriverDelivery | undefined): RouteSpec {
  if (selected && DELIVERY_ROUTES[selected.id]) {
    return DELIVERY_ROUTES[selected.id];
  }
  return DELIVERY_ROUTES['del-1'];
}

export interface DriverDeliveryMapProps {
  selected: DriverDelivery | undefined;
  isTrafficActive: boolean;
}

export function DriverDeliveryMap({ selected, isTrafficActive }: DriverDeliveryMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const landmarksLayerRef = useRef<L.LayerGroup | null>(null);
  const trafficLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);
  const hasFittedOnceRef = useRef(false);

  const selectedRef = useRef<DriverDelivery | undefined>(selected);
  selectedRef.current = selected;

  // Initialize Leaflet map once
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [52.2172, 21.0095],
      zoom: 15,
      minZoom: 12,
      maxZoom: 19,
      zoomControl: false,
      attributionControl: true,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
    }).addTo(map);

    map.attributionControl.setPrefix(false);

    const landmarksLayer = L.layerGroup().addTo(map);
    const trafficLayer = L.layerGroup().addTo(map);
    const routeLayer = L.layerGroup().addTo(map);

    mapRef.current = map;
    landmarksLayerRef.current = landmarksLayer;
    trafficLayerRef.current = trafficLayer;
    routeLayerRef.current = routeLayer;

    const ro = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    ro.observe(el);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      landmarksLayerRef.current = null;
      trafficLayerRef.current = null;
      routeLayerRef.current = null;
      hasFittedOnceRef.current = false;
    };
  }, []);

  // Toggle Traffic Radar corridors
  useEffect(() => {
    const group = trafficLayerRef.current;
    if (!group) return;
    group.clearLayers();
    if (!isTrafficActive) return;

    TRAFFIC_CORRIDORS.forEach((corridor) => {
      L.polyline(corridor.coords, {
        color: '#F59E0B',
        weight: 9,
        opacity: 0.16,
        lineCap: 'round',
        lineJoin: 'round',
        interactive: false,
      }).addTo(group);

      L.polyline(corridor.coords, {
        color: '#F59E0B',
        weight: 3.5,
        opacity: 0.82,
        dashArray: '8 8',
        lineCap: 'round',
        lineJoin: 'round',
        className: 'drv-leaflet-traffic-flow',
      })
        .bindTooltip(corridor.label, {
          sticky: true,
          direction: 'top',
          className: 'drv-leaflet-tooltip drv-leaflet-tooltip--subtle',
        })
        .addTo(group);
    });
  }, [isTrafficActive]);

  // Draw active route + subtle secondary campus landmarks
  useEffect(() => {
    const map = mapRef.current;
    const routeGroup = routeLayerRef.current;
    const landmarkGroup = landmarksLayerRef.current;
    if (!map || !routeGroup || !landmarkGroup) return;

    routeGroup.clearLayers();
    landmarkGroup.clearLayers();

    const spec = getRouteSpec(selected);
    const start = spec.path[0];
    const end = spec.path[spec.path.length - 1];

    // Secondary landmarks (hover-only tooltips so canvas stays uncluttered)
    CAMPUS_LANDMARKS.forEach((lm) => {
      const isActiveEndpoint =
        (lm.pos[0] === start[0] && lm.pos[1] === start[1]) ||
        (lm.pos[0] === end[0] && lm.pos[1] === end[1]);
      if (isActiveEndpoint) return;

      L.circleMarker(lm.pos, {
        radius: lm.kind === 'campus' ? 4.5 : 4,
        color: lm.kind === 'campus' ? 'rgba(232, 219, 198, 0.7)' : 'rgba(212, 175, 55, 0.5)',
        weight: 1.5,
        fillColor: lm.kind === 'campus' ? '#24221F' : '#191714',
        fillOpacity: 0.9,
      })
        .bindTooltip(lm.name, {
          direction: 'top',
          offset: [0, -6],
          className: 'drv-leaflet-tooltip drv-leaflet-tooltip--subtle',
        })
        .addTo(landmarkGroup);
    });

    // Wide translucent gold halo
    L.polyline(spec.path, {
      color: '#D4AF37',
      weight: 12,
      opacity: 0.24,
      lineCap: 'round',
      lineJoin: 'round',
      interactive: false,
    }).addTo(routeGroup);

    // Crisp luminous gold route
    L.polyline(spec.path, {
      color: '#D4AF37',
      weight: 4,
      opacity: 0.95,
      lineCap: 'round',
      lineJoin: 'round',
      interactive: false,
    }).addTo(routeGroup);

    // Animated warm-beige flow dashes
    L.polyline(spec.path, {
      color: '#E8DBC6',
      weight: 2,
      opacity: 0.88,
      dashArray: '8 12',
      lineCap: 'round',
      lineJoin: 'round',
      interactive: false,
      className: 'drv-leaflet-route-flow',
    }).addTo(routeGroup);

    // Pulsing gold origin marker
    const originIcon = L.divIcon({
      className: 'drv-leaflet-marker-wrap',
      html: '<div class="drv-leaflet-origin-pulse"></div><div class="drv-leaflet-origin-core"></div>',
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });

    L.marker(start, { icon: originIcon, zIndexOffset: 200 })
      .bindTooltip(spec.originLabel, {
        permanent: true,
        direction: 'top',
        offset: [0, -14],
        className: 'drv-leaflet-tooltip drv-leaflet-tooltip--origin',
      })
      .addTo(routeGroup);

    // Dark-core warm-beige destination marker
    const destIcon = L.divIcon({
      className: 'drv-leaflet-marker-wrap',
      html: '<div class="drv-leaflet-dest-ring"></div>',
      iconSize: [22, 22],
      iconAnchor: [11, 11],
    });

    L.marker(end, { icon: destIcon, zIndexOffset: 220 })
      .bindTooltip(spec.destLabel, {
        permanent: true,
        direction: 'top',
        offset: [0, -14],
        className: 'drv-leaflet-tooltip drv-leaflet-tooltip--dest',
      })
      .addTo(routeGroup);

    const bounds = L.latLngBounds(spec.path);
    if (!hasFittedOnceRef.current) {
      map.invalidateSize({ animate: false });
      map.fitBounds(bounds, { ...FIT_OPTIONS, animate: false });
      hasFittedOnceRef.current = true;
      window.requestAnimationFrame(() => {
        if (!mapRef.current) return;
        mapRef.current.invalidateSize({ animate: false });
        mapRef.current.fitBounds(bounds, { ...FIT_OPTIONS, animate: false });
      });
    } else {
      map.flyToBounds(bounds, { ...FIT_OPTIONS, duration: 0.65 });
    }
  }, [selected]);

  const handleZoomIn = useCallback(() => {
    mapRef.current?.zoomIn();
  }, []);

  const handleZoomOut = useCallback(() => {
    mapRef.current?.zoomOut();
  }, []);

  const handleRecenter = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const spec = getRouteSpec(selectedRef.current);
    map.flyToBounds(L.latLngBounds(spec.path), { ...FIT_OPTIONS, duration: 0.55 });
  }, []);

  return (
    <div className="drv-leaflet-stage" role="region" aria-label="Interaktywna mapa trasy kurierskiej">
      <div ref={containerRef} className="drv-leaflet-canvas" />

      <div className="drv-map-controls" aria-label="Sterowanie mapą">
        <button
          type="button"
          className="drv-map-ctrl-btn"
          onClick={handleZoomIn}
          aria-label="Przybliż mapę"
          title="Przybliż"
        >
          +
        </button>
        <button
          type="button"
          className="drv-map-ctrl-btn"
          onClick={handleZoomOut}
          aria-label="Oddal mapę"
          title="Oddal"
        >
          −
        </button>
        <button
          type="button"
          className="drv-map-ctrl-btn"
          onClick={handleRecenter}
          aria-label="Wyśrodkuj aktywną trasę"
          title="Wyśrodkuj trasę"
        >
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.9" />
            <path
              d="M12 3v3M12 18v3M3 12h3M18 12h3"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}

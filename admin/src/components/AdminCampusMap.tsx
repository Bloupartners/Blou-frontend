import { useCallback, useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { DriverSummary } from '../data/mockAdminData';

type LatLng = [number, number];

const DRIVER_COORDS: Record<string, { pos: LatLng; route: LatLng[] }> = {
  'd-1': {
    pos: [52.2173, 21.0114],
    route: [
      [52.2165, 21.0072],
      [52.2170, 21.0094],
      [52.2173, 21.0114],
      [52.2173, 21.0138],
      [52.2168, 21.0156],
    ],
  },
  'd-2': {
    pos: [52.2082, 21.0066],
    route: [
      [52.2134, 20.9968],
      [52.2116, 21.0056],
      [52.2082, 21.0066],
      [52.2044, 21.0074],
      [52.2016, 21.0076],
    ],
  },
  'd-3': {
    pos: [52.2143, 20.9985],
    route: [
      [52.2165, 21.0072],
      [52.2156, 21.0022],
      [52.2143, 20.9985],
      [52.2122, 20.9942],
    ],
  },
  'd-4': {
    pos: [52.2196, 21.0124],
    route: [
      [52.2214, 21.0118],
      [52.2196, 21.0124],
      [52.2188, 21.0110],
      [52.2190, 21.0091],
    ],
  },
  'd-5': {
    pos: [52.2160, 21.0064],
    route: [
      [52.2165, 21.0072],
      [52.2160, 21.0064],
    ],
  },
  'd-6': {
    pos: [52.2214, 21.0080],
    route: [
      [52.2232, 21.0046],
      [52.2221, 21.0062],
      [52.2214, 21.0080],
      [52.2206, 21.0102],
    ],
  },
  'd-7': {
    pos: [52.2148, 20.9954],
    route: [
      [52.2134, 20.9968],
      [52.2148, 20.9954],
    ],
  },
  'd-8': {
    pos: [52.2183, 21.0149],
    route: [
      [52.2168, 21.0156],
      [52.2183, 21.0149],
      [52.2204, 21.0146],
    ],
  },
};

const PARTNER_HUBS: { name: string; pos: LatLng }[] = [
  { name: 'Bistro Sąsiedzkie', pos: [52.2165, 21.0072] },
  { name: 'Zielony Talerz', pos: [52.2232, 21.0046] },
  { name: 'Sushi Kampus', pos: [52.2214, 21.0118] },
  { name: 'Mała Italia', pos: [52.2134, 20.9968] },
];

const DELIVERY_ZONES: { label: string; center: LatLng; radius: number }[] = [
  { label: 'DS-1 & LIBRARY ZONE', center: [52.2194, 21.0112], radius: 420 },
  { label: 'FACULTIES EAST', center: [52.2128, 21.0052], radius: 520 },
];

function readAccentColor(): string {
  if (typeof window === 'undefined') return '#22c55e';
  const val = getComputedStyle(document.documentElement).getPropertyValue('--adm-accent').trim();
  return val || '#22c55e';
}

export interface AdminCampusMapProps {
  drivers: DriverSummary[];
  selectedDriverId: string | null;
  onSelectDriver: (id: string) => void;
  showRoutes: boolean;
  showZones: boolean;
  showHubs?: boolean;
  compact?: boolean;
}

export function AdminCampusMap({
  drivers,
  selectedDriverId,
  onSelectDriver,
  showRoutes,
  showZones,
  showHubs = true,
  compact = false,
}: AdminCampusMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const zonesLayerRef = useRef<L.LayerGroup | null>(null);
  const routesLayerRef = useRef<L.LayerGroup | null>(null);
  const hubsLayerRef = useRef<L.LayerGroup | null>(null);
  const driversLayerRef = useRef<L.LayerGroup | null>(null);
  const hasFittedRef = useRef(false);

  const [accentColor, setAccentColor] = useState<string>(() => readAccentColor());

  // Watch documentElement attributes so dynamic theme switches recolor Leaflet SVG layers
  useEffect(() => {
    const syncAccent = () => {
      const next = readAccentColor();
      setAccentColor((prev) => (prev === next ? prev : next));
    };

    syncAccent();
    const observer = new MutationObserver(syncAccent);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'style', 'data-theme', 'data-adm-theme'],
    });
    return () => observer.disconnect();
  }, []);

  // Initialize Leaflet map once
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [52.2165, 21.008],
      zoom: compact ? 14 : 15,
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

    zonesLayerRef.current = L.layerGroup().addTo(map);
    routesLayerRef.current = L.layerGroup().addTo(map);
    hubsLayerRef.current = L.layerGroup().addTo(map);
    driversLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const ro = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    ro.observe(el);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      zonesLayerRef.current = null;
      routesLayerRef.current = null;
      hubsLayerRef.current = null;
      driversLayerRef.current = null;
      hasFittedRef.current = false;
    };
  }, [compact]);

  const getAllDriverCoords = useCallback((): LatLng[] => {
    const pts = drivers
      .map((d) => DRIVER_COORDS[d.id]?.pos)
      .filter((p): p is LatLng => Boolean(p));
    if (pts.length > 0) return pts;
    return [
      [52.2134, 20.9968],
      [52.2232, 21.0156],
    ];
  }, [drivers]);

  // Fit bounds once on initial load
  useEffect(() => {
    const map = mapRef.current;
    if (!map || hasFittedRef.current) return;
    const coords = getAllDriverCoords();
    const fitOpts: L.FitBoundsOptions = {
      paddingTopLeft: [34, 34],
      paddingBottomRight: [34, compact ? 54 : 84],
      maxZoom: compact ? 14 : 15,
      animate: false,
    };
    map.invalidateSize({ animate: false });
    map.fitBounds(L.latLngBounds(coords), fitOpts);
    hasFittedRef.current = true;
    window.requestAnimationFrame(() => {
      if (!mapRef.current) return;
      mapRef.current.invalidateSize({ animate: false });
      mapRef.current.fitBounds(L.latLngBounds(coords), fitOpts);
    });
  }, [compact, getAllDriverCoords]);

  // Zones layer
  useEffect(() => {
    const group = zonesLayerRef.current;
    if (!group) return;
    group.clearLayers();
    if (!showZones) return;

    DELIVERY_ZONES.forEach((zone, idx) => {
      L.circle(zone.center, {
        radius: zone.radius,
        color: idx === 0 ? accentColor : 'rgba(226, 232, 240, 0.35)',
        weight: 1.5,
        dashArray: '6 6',
        fillColor: idx === 0 ? accentColor : '#94a3b8',
        fillOpacity: idx === 0 ? 0.08 : 0.04,
        interactive: true,
      })
        .bindTooltip(zone.label, {
          sticky: true,
          direction: 'top',
          className: 'adm-leaflet-tooltip',
        })
        .addTo(group);
    });
  }, [showZones, accentColor]);

  // Partner kitchen hubs layer
  useEffect(() => {
    const group = hubsLayerRef.current;
    if (!group) return;
    group.clearLayers();
    if (!showHubs) return;

    PARTNER_HUBS.forEach((hub) => {
      const icon = L.divIcon({
        className: 'adm-leaflet-marker-wrap',
        html: '<div class="adm-leaflet-hub-pin"><span></span></div>',
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      });

      L.marker(hub.pos, { icon, zIndexOffset: 50 })
        .bindTooltip(hub.name, {
          direction: 'right',
          offset: [10, 0],
          className: 'adm-leaflet-tooltip adm-leaflet-tooltip--hub',
        })
        .addTo(group);
    });
  }, [showHubs, accentColor]);

  // Driver routes layer
  useEffect(() => {
    const group = routesLayerRef.current;
    if (!group) return;
    group.clearLayers();
    if (!showRoutes) return;

    drivers.forEach((drv) => {
      const spec = DRIVER_COORDS[drv.id];
      if (!spec || spec.route.length < 2) return;
      const isSel = drv.id === selectedDriverId;

      if (isSel) {
        L.polyline(spec.route, {
          color: accentColor,
          weight: 9,
          opacity: 0.2,
          lineCap: 'round',
          lineJoin: 'round',
          interactive: false,
        }).addTo(group);
      }

      L.polyline(spec.route, {
        color: accentColor,
        weight: isSel ? 3.5 : 1.75,
        opacity: isSel ? 0.96 : 0.36,
        dashArray: isSel ? undefined : '5 6',
        lineCap: 'round',
        lineJoin: 'round',
        interactive: false,
      }).addTo(group);
    });
  }, [drivers, selectedDriverId, showRoutes, accentColor]);

  // Clickable courier pins layer
  useEffect(() => {
    const group = driversLayerRef.current;
    if (!group) return;
    group.clearLayers();

    drivers.forEach((drv) => {
      const spec = DRIVER_COORDS[drv.id];
      if (!spec) return;
      const isSel = drv.id === selectedDriverId;

      const icon = L.divIcon({
        className: 'adm-leaflet-marker-wrap',
        html: `<div class="adm-leaflet-driver-pin ${isSel ? 'adm-leaflet-driver-pin--selected' : ''}" style="${
          isSel ? '' : `border-color:${drv.avatarColor}`
        }">${drv.initials}</div>`,
        iconSize: isSel ? [34, 34] : [26, 26],
        iconAnchor: isSel ? [17, 17] : [13, 13],
      });

      L.marker(spec.pos, {
        icon,
        zIndexOffset: isSel ? 400 : 180,
      })
        .bindTooltip(
          `${drv.name} · ${drv.etaMin > 0 ? `${drv.etaMin}m ETA` : drv.status}`,
          {
            direction: 'top',
            offset: [0, isSel ? -18 : -14],
            className: 'adm-leaflet-tooltip',
          }
        )
        .on('click', () => {
          onSelectDriver(drv.id);
        })
        .addTo(group);
    });
  }, [drivers, selectedDriverId, onSelectDriver, accentColor]);

  const handleZoomIn = useCallback(() => {
    mapRef.current?.zoomIn();
  }, []);

  const handleZoomOut = useCallback(() => {
    mapRef.current?.zoomOut();
  }, []);

  const handleFit = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const coords = getAllDriverCoords();
    map.flyToBounds(L.latLngBounds(coords), {
      paddingTopLeft: [34, 34],
      paddingBottomRight: [34, compact ? 54 : 84],
      maxZoom: compact ? 14 : 15,
      duration: 0.5,
    });
  }, [compact, getAllDriverCoords]);

  return (
    <div
      className={`adm-leaflet-stage ${compact ? 'adm-leaflet-stage--compact' : ''}`}
      role="region"
      aria-label="Live Warsaw campus courier map"
    >
      <div ref={containerRef} className="adm-leaflet-canvas" />

      <div className="adm-map-controls" aria-label="Map controls">
        <button
          type="button"
          className="adm-map-ctrl-btn"
          onClick={handleZoomIn}
          aria-label="Zoom in"
          title="Zoom in"
        >
          +
        </button>
        <button
          type="button"
          className="adm-map-ctrl-btn"
          onClick={handleZoomOut}
          aria-label="Zoom out"
          title="Zoom out"
        >
          −
        </button>
        <button
          type="button"
          className="adm-map-ctrl-btn"
          onClick={handleFit}
          aria-label="Fit all couriers"
          title="Fit all couriers"
        >
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" aria-hidden="true">
            <path
              d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}

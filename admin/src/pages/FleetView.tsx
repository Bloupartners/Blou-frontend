import { useMemo, useState } from 'react';
import { useAdminData } from '../context/adminDataCore';
import type { AdminSection, DriverSummary } from '../data/mockAdminData';

interface FleetViewProps {
  onNavigate: (section: AdminSection) => void;
}

type CourierFilter = 'All' | DriverSummary['status'];

export function FleetView({ onNavigate }: FleetViewProps) {
  const { drivers, partners } = useAdminData();
  const [filter, setFilter] = useState<CourierFilter>('All');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(drivers[0]?.id || '');
  const [showRoutes, setShowRoutes] = useState(true);
  const [showZones, setShowZones] = useState(true);
  const [showHubs, setShowHubs] = useState(true);

  const counts = useMemo(
    () => ({
      All: drivers.length,
      Delivering: drivers.filter((d) => d.status === 'Delivering').length,
      'On Shift': drivers.filter((d) => d.status === 'On Shift').length,
      Break: drivers.filter((d) => d.status === 'Break').length,
    }),
    [drivers]
  );

  const filteredDrivers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return drivers.filter((d) => {
      const matchesStatus = filter === 'All' || d.status === filter;
      const matchesQuery =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.zone.toLowerCase().includes(q) ||
        d.vehicle.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [drivers, filter, query]);

  const selectedDriver = useMemo(
    () => drivers.find((d) => d.id === selectedId) || filteredDrivers[0] || drivers[0],
    [drivers, filteredDrivers, selectedId]
  );

  return (
    <div className="adm-fleet-shell">
      {/* Left Courier Roster Panel */}
      <aside className="adm-glass-card adm-fleet-list-panel" aria-label="Campus courier roster">
        <div className="adm-fleet-list-head">
          <div>
            <h2 className="adm-v2-card-title">Fleet</h2>
            <p className="adm-v2-card-sub">
              {counts.Delivering} delivering · {counts['On Shift']} on shift
            </p>
          </div>
          <span className="adm-live-chip">
            <span className="adm-live-dot" aria-hidden="true" />
            Live
          </span>
        </div>

        <div className="adm-fleet-filters">
          {(['All', 'Delivering', 'On Shift', 'Break'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`adm-chip ${filter === status ? 'adm-chip--active' : ''}`}
            >
              {status} ({counts[status]})
            </button>
          ))}
        </div>

        <input
          type="search"
          aria-label="Filter couriers by name or zone"
          placeholder="Search courier or campus zone…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="adm-input adm-input--compact"
        />

        <div className="adm-fleet-roster">
          {filteredDrivers.map((drv) => {
            const isSelected = selectedDriver?.id === drv.id;
            return (
              <button
                key={drv.id}
                type="button"
                onClick={() => setSelectedId(drv.id)}
                className={`adm-fleet-row ${isSelected ? 'adm-fleet-row--active' : ''}`}
              >
                <span
                  className="adm-fleet-avatar"
                  style={{ backgroundColor: drv.avatarColor }}
                  aria-hidden="true"
                >
                  {drv.initials}
                </span>

                <span className="adm-fleet-row__meta">
                  <strong>{drv.name}</strong>
                  <small>
                    {drv.vehicle} · {drv.zone}
                  </small>
                </span>

                <span
                  className={`adm-fleet-status ${
                    drv.status === 'Delivering'
                      ? 'adm-fleet-status--live'
                      : drv.status === 'On Shift'
                        ? 'adm-fleet-status--ready'
                        : 'adm-fleet-status--idle'
                  }`}
                >
                  {drv.status}
                </span>
              </button>
            );
          })}
          {filteredDrivers.length === 0 && (
            <p className="adm-v2-card-sub">No couriers match your filter.</p>
          )}
        </div>
      </aside>

      {/* Right Interactive Campus Radar Map */}
      <section className="adm-glass-card adm-fleet-map-panel" aria-label="Live campus telemetry map">
        <div className="adm-fleet-map-toolbar">
          <div className="adm-fleet-map-title">
            <span className="adm-live-dot" aria-hidden="true" />
            <span>Warsaw Campus Sector · {partners.filter((p) => p.status === 'Active').length} active hubs</span>
          </div>

          <div className="adm-map-layer-pills">
            <button
              type="button"
              aria-pressed={showRoutes}
              onClick={() => setShowRoutes((v) => !v)}
              className={`adm-map-pill ${showRoutes ? 'adm-map-pill--active' : ''}`}
            >
              Routes
            </button>
            <button
              type="button"
              aria-pressed={showZones}
              onClick={() => setShowZones((v) => !v)}
              className={`adm-map-pill ${showZones ? 'adm-map-pill--active' : ''}`}
            >
              Zones
            </button>
            <button
              type="button"
              aria-pressed={showHubs}
              onClick={() => setShowHubs((v) => !v)}
              className={`adm-map-pill ${showHubs ? 'adm-map-pill--active' : ''}`}
            >
              Hubs
            </button>
          </div>
        </div>

        <div className="adm-fleet-map-canvas">
          <svg
            viewBox="0 0 820 440"
            className="adm-fleet-svg"
            role="img"
            aria-label="Campus courier tracking map"
          >
            <defs>
              <pattern id="fleetGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="rgba(255,255,255,0.045)"
                  strokeWidth="1"
                />
              </pattern>
              <radialGradient id="radarSweep" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(var(--adm-accent-rgb), 0.16)" />
                <stop offset="100%" stopColor="rgba(var(--adm-accent-rgb), 0)" />
              </radialGradient>
            </defs>

            <rect width="820" height="440" fill="url(#fleetGrid)" />

            {/* Stylized campus avenues */}
            <path
              d="M 40 310 Q 260 270 460 215 T 790 120"
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="14"
              strokeLinecap="round"
            />
            <path
              d="M 140 60 L 310 390 M 430 45 L 590 400 M 60 155 L 770 285"
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="7"
              strokeLinecap="round"
            />

            {/* Optional Campus Delivery Zones */}
            {showZones && (
              <g>
                <ellipse
                  cx="390"
                  cy="210"
                  rx="135"
                  ry="84"
                  fill="rgba(var(--adm-accent-rgb), 0.06)"
                  stroke="rgba(var(--adm-accent-rgb), 0.24)"
                  strokeDasharray="6 6"
                />
                <ellipse
                  cx="605"
                  cy="205"
                  rx="115"
                  ry="76"
                  fill="rgba(255,255,255,0.02)"
                  stroke="rgba(255,255,255,0.12)"
                  strokeDasharray="4 6"
                />
                <text x="275" y="135" className="adm-map-zone-text">
                  DS-1 &amp; LIBRARY ZONE
                </text>
                <text x="538" y="140" className="adm-map-zone-text">
                  FACULTIES EAST
                </text>
              </g>
            )}

            {/* Selected Courier Focus Glow */}
            {selectedDriver && (
              <circle
                cx={selectedDriver.mapX}
                cy={selectedDriver.mapY}
                r="76"
                fill="url(#radarSweep)"
              />
            )}

            {/* Courier Active Routes */}
            {showRoutes &&
              filteredDrivers.map((drv) => {
                const isSel = selectedDriver?.id === drv.id;
                return (
                  <path
                    key={`route-${drv.id}`}
                    d={drv.routePath}
                    fill="none"
                    stroke={isSel ? 'var(--adm-accent)' : 'rgba(var(--adm-accent-rgb), 0.28)'}
                    strokeWidth={isSel ? 3.2 : 1.75}
                    strokeDasharray={isSel ? 'none' : '5 5'}
                    strokeLinecap="round"
                  />
                );
              })}

            {/* Partner Kitchen Hubs */}
            {showHubs &&
              [
                { name: 'Bistro Sąsiedzkie', x: 190, y: 310 },
                { name: 'Zielony Talerz', x: 330, y: 225 },
                { name: 'Sushi Kampus', x: 435, y: 285 },
                { name: 'Mała Italia', x: 555, y: 155 },
              ].map((hub) => (
                <g key={hub.name} transform={`translate(${hub.x}, ${hub.y})`}>
                  <rect
                    x="-9"
                    y="-9"
                    width="18"
                    height="18"
                    rx="5"
                    fill="#11161D"
                    stroke="rgba(255,255,255,0.28)"
                    strokeWidth="1.5"
                  />
                  <circle cx="0" cy="0" r="3.2" fill="var(--adm-accent)" />
                  <text x="14" y="4" className="adm-map-hub-label">
                    {hub.name}
                  </text>
                </g>
              ))}

            {/* Courier Pins */}
            {filteredDrivers.map((drv) => {
              const isSel = selectedDriver?.id === drv.id;
              return (
                <g
                  key={drv.id}
                  transform={`translate(${drv.mapX}, ${drv.mapY})`}
                  onClick={() => setSelectedId(drv.id)}
                  style={{ cursor: 'pointer' }}
                >
                  {isSel && (
                    <circle
                      r="20"
                      fill="rgba(var(--adm-accent-rgb), 0.24)"
                      stroke="var(--adm-accent)"
                      strokeWidth="1.5"
                    />
                  )}
                  <circle
                    r={isSel ? 13 : 10}
                    fill={isSel ? 'var(--adm-accent)' : '#161B22'}
                    stroke={isSel ? '#080B07' : drv.avatarColor}
                    strokeWidth="2.5"
                  />
                  <text
                    y="3.5"
                    textAnchor="middle"
                    fontSize={isSel ? '9.5' : '8'}
                    fontWeight="800"
                    fill={isSel ? 'var(--adm-accent-ink)' : '#F8FAFC'}
                  >
                    {drv.initials}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Bottom Floating Courier Telemetry Dock */}
          {selectedDriver && (
            <div className="adm-fleet-telemetry-bar">
              <div className="adm-fleet-telemetry-id">
                <span
                  className="adm-fleet-avatar"
                  style={{ backgroundColor: selectedDriver.avatarColor }}
                  aria-hidden="true"
                >
                  {selectedDriver.initials}
                </span>
                <div>
                  <strong>{selectedDriver.name}</strong>
                  <span>
                    {selectedDriver.currentOrderCode} → {selectedDriver.dropoffPoint}
                  </span>
                </div>
              </div>

              <div className="adm-fleet-metrics">
                <div>
                  <small>ETA</small>
                  <strong className="adm-num">
                    {selectedDriver.etaMin > 0 ? `${selectedDriver.etaMin} min` : 'Standby'}
                  </strong>
                </div>
                <div>
                  <small>DISTANCE</small>
                  <strong className="adm-num">{selectedDriver.distanceKm.toFixed(1)} km</strong>
                </div>
                <div>
                  <small>SPEED</small>
                  <strong className="adm-num">{selectedDriver.speedKmh} km/h</strong>
                </div>
                <div>
                  <small>ON-TIME</small>
                  <strong className="adm-num">{selectedDriver.onTimeRate}</strong>
                </div>
                <div>
                  <small>TODAY</small>
                  <strong className="adm-num">{selectedDriver.completedToday} drops</strong>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('messages')}
                className="adm-accent-btn"
              >
                Message courier
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

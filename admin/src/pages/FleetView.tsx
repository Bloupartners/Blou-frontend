import { useMemo, useState } from 'react';
import { useAdminData } from '../context/adminDataCore';
import { AdminCampusMap } from '../components/AdminCampusMap';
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
          <AdminCampusMap
            drivers={filteredDrivers}
            selectedDriverId={selectedDriver?.id ?? null}
            onSelectDriver={setSelectedId}
            showRoutes={showRoutes}
            showZones={showZones}
            showHubs={showHubs}
          />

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

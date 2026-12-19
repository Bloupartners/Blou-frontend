import { useMemo, useState } from 'react';
import { useAdminAuth } from '../context/adminAuthCore';
import { useAdminData } from '../context/adminDataCore';
import { useAdminTheme } from '../context/adminThemeCore';
import { AdminCampusMap } from '../components/AdminCampusMap';
import {
  ORDERS_BY_HOUR,
  RANGE_SNAPSHOTS,
  type AdminSection,
} from '../data/mockAdminData';

interface DashboardViewProps {
  onNavigate: (section: AdminSection) => void;
}

function formatPln(amount: number): string {
  return `${Math.round(amount).toLocaleString('pl-PL')} zł`;
}

function formatTodayDate(): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(new Date());
}

export function DashboardView({ onNavigate }: DashboardViewProps) {
  const { session } = useAdminAuth();
  const { timeRange, setTimeRange, partners, drivers, adminOrders, moveOrderStage } =
    useAdminData();
  const { activeTheme } = useAdminTheme();

  const [dispatchFilter, setDispatchFilter] = useState<'all' | 'to_pack' | 'shipped'>('all');
  const [mapShowRoutes, setMapShowRoutes] = useState(true);
  const [mapShowZones, setMapShowZones] = useState(true);
  const [selectedDriverId, setSelectedDriverId] = useState<string>(drivers[0]?.id || 'd-1');

  const firstName = session?.fullName.split(' ')[0] || 'Daniel';
  const snapshot = RANGE_SNAPSHOTS[timeRange];
  const progressPct = Math.min(100, Math.round((snapshot.revenue / snapshot.target) * 100));

  const activePartners = useMemo(() => partners.filter((p) => p.status === 'Active'), [partners]);
  const deliveringDrivers = useMemo(
    () => drivers.filter((d) => d.status === 'Delivering'),
    [drivers]
  );

  const selectedDriver = useMemo(
    () => drivers.find((d) => d.id === selectedDriverId) || drivers[0],
    [drivers, selectedDriverId]
  );

  const dispatchList = useMemo(() => {
    if (dispatchFilter === 'to_pack') {
      return adminOrders.filter((o) => o.stage === 'to_pack').slice(0, 6);
    }
    if (dispatchFilter === 'shipped') {
      return adminOrders.filter((o) => o.stage === 'packed' || o.stage === 'shipped').slice(0, 6);
    }
    return adminOrders.slice(0, 6);
  }, [adminOrders, dispatchFilter]);

  const maxHourlyOrders = useMemo(
    () => Math.max(...ORDERS_BY_HOUR.map((h) => h.orders), 1),
    []
  );

  const slaScore = 97.5;
  const slaRadius = 35;
  const slaCircumference = 2 * Math.PI * slaRadius;
  const slaOffset = slaCircumference * (1 - slaScore / 100);

  return (
    <div className="adm-cmd-dash">
      {/* Command Greeting Header matching video 00:04 */}
      <div className="adm-cmd-hero-head">
        <div>
          <h1 className="adm-greeting-h1">Good afternoon, {firstName}</h1>
          <p className="adm-greeting-sub">
            {formatTodayDate()} · Warsaw Campus Network · {activePartners.length} active partners
          </p>
        </div>

        <div className="adm-range-seg" role="group" aria-label="Dashboard time range">
          {(['Week', 'Month', 'Quarter'] as const).map((range) => (
            <button
              key={range}
              type="button"
              onClick={() => setTimeRange(range)}
              className={`adm-range-btn ${timeRange === range ? 'adm-range-btn--active' : ''}`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* Top 3-Column Bento Grid: Hero Theme Revenue Card | Isometric 3D Map | Dispatch Feed */}
      <div className="adm-bento-top">
        {/* 1. Luminous Theme-Colored Hero Revenue Card */}
        <article
          className="adm-hero-accent-card"
          style={{
            background: activeTheme.heroGradient,
            color: activeTheme.heroInk,
          }}
        >
          <div className="adm-hero-accent-card__top">
            <span className="adm-hero-eyebrow">TODAY&apos;S REVENUE</span>
            <span className="adm-hero-delta-pill">{snapshot.growthPct}</span>
          </div>

          <strong className="adm-hero-amount adm-num">{formatPln(snapshot.revenue)}</strong>
          <p className="adm-hero-sub">
            Target {formatPln(snapshot.target)} · {progressPct}% reached
          </p>

          <svg viewBox="0 0 240 62" className="adm-hero-spark" aria-hidden="true">
            <path
              d="M4 50 C28 48, 44 30, 74 34 C104 38, 126 16, 158 22 C188 28, 212 10, 236 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              opacity="0.88"
            />
            <circle cx="236" cy="12" r="4.5" fill="currentColor" />
          </svg>

          <div className="adm-hero-stats-grid">
            <div>
              <span>Total Sales / Orders</span>
              <strong className="adm-num">{snapshot.totalSales.toLocaleString('pl-PL')}</strong>
            </div>
            <div>
              <span>Active Clientele</span>
              <strong className="adm-num">{snapshot.activeClients.toLocaleString('pl-PL')}</strong>
            </div>
            <div>
              <span>Active Partners</span>
              <strong className="adm-num">{activePartners.length}</strong>
            </div>
          </div>
        </article>

        {/* 2. Dark Isometric 3D Campus Operations Map Card */}
        <section
          className="adm-glass-card adm-iso-map-card"
          aria-label="Campus live isometric delivery map"
        >
          <div className="adm-iso-map-head">
            <div className="adm-iso-map-title">
              <span className="adm-live-dot" aria-hidden="true" />
              <strong>Live Campus Telemetry</strong>
              <span>{deliveringDrivers.length} active runs</span>
            </div>

            <div className="adm-map-layer-pills">
              <button
                type="button"
                aria-pressed={mapShowRoutes}
                onClick={() => setMapShowRoutes((v) => !v)}
                className={`adm-map-pill ${mapShowRoutes ? 'adm-map-pill--active' : ''}`}
              >
                Routes
              </button>
              <button
                type="button"
                aria-pressed={mapShowZones}
                onClick={() => setMapShowZones((v) => !v)}
                className={`adm-map-pill ${mapShowZones ? 'adm-map-pill--active' : ''}`}
              >
                Zones
              </button>
              <button
                type="button"
                onClick={() => onNavigate('fleet')}
                className="adm-glass-link-btn"
              >
                Open Fleet →
              </button>
            </div>
          </div>

          <div className="adm-iso-map-stage">
            <AdminCampusMap
              drivers={drivers}
              selectedDriverId={selectedDriver?.id ?? null}
              onSelectDriver={setSelectedDriverId}
              showRoutes={mapShowRoutes}
              showZones={mapShowZones}
              showHubs={false}
              compact
            />

            {selectedDriver && (
              <div className="adm-iso-chip-overlay">
                <span className="adm-live-dot" aria-hidden="true" />
                <span>
                  <strong>{selectedDriver.name}</strong> · {selectedDriver.dropoffPoint} ·{' '}
                  {selectedDriver.etaMin > 0 ? `${selectedDriver.etaMin}m ETA` : 'On standby'}
                </span>
              </div>
            )}
          </div>
        </section>

        {/* 3. Right Dispatch Feed Card */}
        <section className="adm-glass-card adm-dispatch-card" aria-label="Live order dispatch feed">
          <div className="adm-v2-card-head">
            <div>
              <h2 className="adm-v2-card-title">Dispatch</h2>
              <p className="adm-v2-card-sub">Real-time kitchen &amp; rider stream</p>
            </div>
            <button type="button" onClick={() => onNavigate('orders')} className="adm-glass-link-btn">
              Board →
            </button>
          </div>

          <div className="adm-dispatch-tabs">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'to_pack', label: 'To pack' },
                { id: 'shipped', label: 'In transit' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setDispatchFilter(item.id)}
                className={`adm-chip ${dispatchFilter === item.id ? 'adm-chip--active' : ''}`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="adm-dispatch-list">
            {dispatchList.map((order) => (
              <div key={order.id} className="adm-dispatch-row">
                <div className="adm-dispatch-row__main">
                  <span className="adm-order-avatar" aria-hidden="true">
                    {order.customerInitials}
                  </span>
                  <div className="adm-dispatch-row__text">
                    <strong>
                      {order.orderCode} · {order.customerName}
                    </strong>
                    <span>
                      {order.partnerName} · {order.placedLabel}
                    </span>
                  </div>
                </div>

                <div className="adm-dispatch-row__end">
                  <strong className="adm-num">{order.total} zł</strong>
                  {order.stage === 'to_pack' ? (
                    <button
                      type="button"
                      onClick={() => moveOrderStage(order.id, 'packed')}
                      className="adm-pack-btn"
                    >
                      Pack
                    </button>
                  ) : (
                    <span className="adm-dispatch-stage-tag">{order.stage.replace('_', ' ')}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom 3-Column Row: SLA Gauge & Partners | Orders by Hour | Drivers in Flight */}
      <div className="adm-bento-bottom">
        {/* 1. Delivery Score / SLA Radial Ring */}
        <section className="adm-glass-card adm-sla-card" aria-label="Delivery SLA score">
          <div className="adm-v2-card-head">
            <div>
              <h2 className="adm-v2-card-title">Delivery Score</h2>
              <p className="adm-v2-card-sub">On-time &amp; partner quality</p>
            </div>
            <span className="adm-sla-star">4.9 ★</span>
          </div>

          <div className="adm-sla-body">
            <div className="adm-goal-ring-wrap">
              <svg viewBox="0 0 96 96" className="adm-goal-svg" aria-hidden="true">
                <circle
                  cx="48"
                  cy="48"
                  r={slaRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="8"
                />
                <circle
                  cx="48"
                  cy="48"
                  r={slaRadius}
                  fill="none"
                  stroke="var(--adm-accent)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={slaCircumference}
                  strokeDashoffset={slaOffset}
                  transform="rotate(-90 48 48)"
                />
              </svg>
              <div className="adm-goal-center">
                <strong className="adm-num">{slaScore}%</strong>
                <span>on-time</span>
              </div>
            </div>

            <dl className="adm-goal-stats">
              <div>
                <dt>Avg ETA</dt>
                <dd className="adm-num">14.1 min</dd>
              </div>
              <div>
                <dt>Avg Order</dt>
                <dd className="adm-num">{snapshot.avgOrderValue.toFixed(2)} zł</dd>
              </div>
              <div>
                <dt>Pending Contracts</dt>
                <dd className="adm-num">
                  {partners.filter((p) => p.status !== 'Active').length} partners
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* 2. Orders by Hour Vertical Bar Chart */}
        <section className="adm-glass-card adm-hourly-card" aria-label="Orders by hour">
          <div className="adm-v2-card-head">
            <div>
              <h2 className="adm-v2-card-title">Orders by Hour</h2>
              <p className="adm-v2-card-sub">Peak windows: 12:00 &amp; 18:00 campus rush</p>
            </div>
            <button type="button" onClick={() => onNavigate('data')} className="adm-glass-link-btn">
              Analytics →
            </button>
          </div>

          <div className="adm-hourly-bars" role="img" aria-label="Hourly order volume bars">
            {ORDERS_BY_HOUR.map((item) => {
              const heightPct = Math.max(12, Math.round((item.orders / maxHourlyOrders) * 100));
              return (
                <div key={item.hour} className="adm-hour-col" title={`${item.hour}:00 · ${item.orders} orders`}>
                  <div className="adm-hour-track">
                    <div
                      className={`adm-hour-fill ${item.peak ? 'adm-hour-fill--peak' : ''}`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span>{item.hour}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. Drivers in Flight */}
        <section className="adm-glass-card adm-drivers-card" aria-label="Drivers in flight">
          <div className="adm-v2-card-head">
            <div>
              <h2 className="adm-v2-card-title">Drivers in Flight</h2>
              <p className="adm-v2-card-sub">{drivers.length} active campus couriers</p>
            </div>
            <button type="button" onClick={() => onNavigate('fleet')} className="adm-glass-link-btn">
              Fleet →
            </button>
          </div>

          <div className="adm-queue-list">
            {drivers.slice(0, 4).map((drv) => (
              <div key={drv.id} className="adm-queue-row">
                <div className="adm-queue-main">
                  <span
                    className="adm-fleet-avatar"
                    style={{ backgroundColor: drv.avatarColor }}
                    aria-hidden="true"
                  >
                    {drv.initials}
                  </span>
                  <div>
                    <strong>{drv.name}</strong>
                    <span>
                      {drv.zone} · {drv.completedToday} drops · {drv.onTimeRate}
                    </span>
                  </div>
                </div>
                <span className="adm-dispatch-stage-tag">
                  {drv.etaMin > 0 ? `${drv.etaMin}m ETA` : drv.status}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

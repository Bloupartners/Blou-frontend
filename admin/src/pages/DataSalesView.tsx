import { useMemo, useState } from 'react';
import { useAdminData } from '../context/adminDataCore';
import {
  DELIVERY_DURATION_BUCKETS,
  HUB_SLA_METRICS,
  ORDER_HEATMAP_HOURS,
  ORDER_HEATMAP_MATRIX,
  RANGE_SNAPSHOTS,
  type TimeRange,
} from '../data/mockAdminData';

type DataTab = 'analytics' | 'sales' | 'clients' | 'drivers';

const ORDERS_SERIES: Record<
  TimeRange,
  { labels: string[]; primary: number[]; previous: number[]; yMax: number; yTicks: number[] }
> = {
  Week: {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    primary: [182, 204, 219, 248, 266, 174, 165],
    previous: [158, 176, 192, 208, 224, 152, 146],
    yMax: 300,
    yTicks: [300, 200, 100],
  },
  Month: {
    labels: ['Dec 1', 'Dec 5', 'Dec 9', 'Dec 13', 'Dec 17', 'Dec 21', 'Dec 27'],
    primary: [620, 740, 810, 890, 960, 845, 920],
    previous: [540, 635, 690, 740, 795, 725, 780],
    yMax: 1050,
    yTicks: [1000, 700, 400],
  },
  Quarter: {
    labels: ['Oct W1', 'Oct W3', 'Nov W1', 'Nov W3', 'Dec W1', 'Dec W2', 'Dec W4'],
    primary: [1080, 1290, 1420, 1610, 1790, 1880, 1980],
    previous: [920, 1080, 1180, 1340, 1490, 1580, 1640],
    yMax: 2200,
    yTicks: [2000, 1400, 800],
  },
};

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    d += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

export function DataSalesView() {
  const { timeRange, setTimeRange, sales, clients, drivers } = useAdminData();
  const [tab, setTab] = useState<DataTab>('analytics');
  const [query, setQuery] = useState('');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [hoveredHeat, setHoveredHeat] = useState<{ day: string; hour: string; level: number } | null>(
    null
  );

  const snapshot = RANGE_SNAPSHOTS[timeRange];
  const series = ORDERS_SERIES[timeRange];

  const chartW = 580;
  const chartH = 176;
  const padL = 44;
  const padR = 32;
  const padT = 14;
  const padB = 26;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;

  const primaryPoints = useMemo(
    () =>
      series.primary.map((val, idx) => ({
        x: padL + (idx / Math.max(1, series.primary.length - 1)) * innerW,
        y: padT + (1 - val / series.yMax) * innerH,
        val,
        label: series.labels[idx],
      })),
    [series, innerW, innerH]
  );

  const previousPoints = useMemo(
    () =>
      series.previous.map((val, idx) => ({
        x: padL + (idx / Math.max(1, series.previous.length - 1)) * innerW,
        y: padT + (1 - val / series.yMax) * innerH,
        val,
      })),
    [series, innerW, innerH]
  );

  const primaryPath = useMemo(() => buildSmoothPath(primaryPoints), [primaryPoints]);
  const previousPath = useMemo(() => buildSmoothPath(previousPoints), [previousPoints]);
  const areaPath = useMemo(() => {
    if (primaryPoints.length === 0) return '';
    const last = primaryPoints[primaryPoints.length - 1];
    const first = primaryPoints[0];
    const bottomY = (padT + innerH).toFixed(1);
    return `${primaryPath} L ${last.x.toFixed(1)} ${bottomY} L ${first.x.toFixed(1)} ${bottomY} Z`;
  }, [primaryPath, primaryPoints, innerH]);

  const activePoint =
    hoveredIdx !== null ? primaryPoints[hoveredIdx] : primaryPoints[primaryPoints.length - 1];

  const filteredSales = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sales;
    return sales.filter(
      (s) =>
        s.orderCode.toLowerCase().includes(q) ||
        s.clientName.toLowerCase().includes(q) ||
        s.partnerName.toLowerCase().includes(q) ||
        s.campusDropoff.toLowerCase().includes(q)
    );
  }, [sales, query]);

  const filteredClients = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.campusZone.toLowerCase().includes(q)
    );
  }, [clients, query]);

  function exportCsv() {
    const header = 'Order,Client,Partner,Campus,AmountPLN,CommissionPLN,Status,Time\n';
    const rows = sales
      .map(
        (s) =>
          `${s.orderCode},"${s.clientName}","${s.partnerName}","${s.campusDropoff}",${s.amount.toFixed(2)},${s.commission.toFixed(2)},${s.paymentStatus},"${s.timestamp}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'blou-sales-report.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="adm-stack">
      {/* Analytics Header & Controls matching video 00:02 / 00:09 */}
      <div className="adm-analytics-header">
        <div>
          <h1 className="adm-greeting-h1">Analytics</h1>
          <p className="adm-greeting-sub">
            Orders, gross revenue, hub SLA and campus demand density
          </p>
        </div>

        <div className="adm-analytics-actions">
          <div className="adm-range-seg" role="group" aria-label="Analytics time range">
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

          <button type="button" onClick={exportCsv} className="adm-glass-btn">
            Export CSV
          </button>
        </div>
      </div>

      {/* Sub-view Switcher */}
      <div className="adm-toolbar">
        <div className="adm-filter-pills">
          <button
            type="button"
            onClick={() => setTab('analytics')}
            className={`adm-chip ${tab === 'analytics' ? 'adm-chip--active' : ''}`}
          >
            Overview Analytics
          </button>
          <button
            type="button"
            onClick={() => setTab('sales')}
            className={`adm-chip ${tab === 'sales' ? 'adm-chip--active' : ''}`}
          >
            Sales Ledger ({sales.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('clients')}
            className={`adm-chip ${tab === 'clients' ? 'adm-chip--active' : ''}`}
          >
            Active Clientele ({clients.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('drivers')}
            className={`adm-chip ${tab === 'drivers' ? 'adm-chip--active' : ''}`}
          >
            Campus Couriers ({drivers.length})
          </button>
        </div>

        {tab !== 'analytics' && (
          <input
            type="search"
            placeholder="Search sales, clients, zones…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="adm-input adm-input--compact"
          />
        )}
      </div>

      {/* 4 KPI Strip matching video 00:09 */}
      <div className="adm-analytics-kpis">
        <article className="adm-glass-card adm-an-kpi">
          <span>Total Orders ({timeRange})</span>
          <strong className="adm-num">{snapshot.totalSales.toLocaleString('pl-PL')}</strong>
          <small className="adm-an-delta">+18.6% vs prior</small>
        </article>
        <article className="adm-glass-card adm-an-kpi">
          <span>Gross Revenue</span>
          <strong className="adm-num">{snapshot.revenue.toLocaleString('pl-PL')} zł</strong>
          <small className="adm-an-delta">{snapshot.growthPct} growth</small>
        </article>
        <article className="adm-glass-card adm-an-kpi">
          <span>Avg Delivery Time</span>
          <strong className="adm-num">14.1 min</strong>
          <small className="adm-an-delta">-1.4m faster</small>
        </article>
        <article className="adm-glass-card adm-an-kpi">
          <span>On-Time Rate</span>
          <strong className="adm-num">94.1%</strong>
          <small className="adm-an-delta">{snapshot.activeClients.toLocaleString('pl-PL')} active clients</small>
        </article>
      </div>

      {tab === 'analytics' && (
        <div className="adm-analytics-grid">
          {/* Chart 1: Orders per Day Spline */}
          <section className="adm-glass-card adm-an-panel" aria-label="Orders per day spline chart">
            <div className="adm-v2-card-head">
              <div>
                <h2 className="adm-v2-card-title">Orders per day</h2>
                <p className="adm-v2-card-sub">
                  {activePoint?.label}: <strong className="adm-num">{activePoint?.val}</strong> orders
                </p>
              </div>
              <div className="adm-legend-row">
                <span>
                  <i className="adm-legend-dot adm-legend-dot--accent" /> Completed
                </span>
                <span>
                  <i className="adm-legend-dot adm-legend-dot--muted" /> Previous
                </span>
              </div>
            </div>

            <div className="adm-v2-svg-wrap">
              <svg viewBox={`0 0 ${chartW} ${chartH}`} className="adm-v2-svg">
                <defs>
                  <linearGradient id="anAccentArea" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="var(--adm-accent)" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="var(--adm-accent)" stopOpacity="0.01" />
                  </linearGradient>
                </defs>

                {series.yTicks.map((tick) => {
                  const y = padT + (1 - tick / series.yMax) * innerH;
                  return (
                    <g key={tick}>
                      <line
                        x1={padL}
                        y1={y}
                        x2={chartW - padR}
                        y2={y}
                        stroke="rgba(255,255,255,0.07)"
                        strokeDasharray="4 4"
                      />
                      <text x={padL - 8} y={y + 4} textAnchor="end" className="adm-chart-axis-text">
                        {tick}
                      </text>
                    </g>
                  );
                })}

                <path
                  d={previousPath}
                  fill="none"
                  stroke="rgba(255,255,255,0.28)"
                  strokeWidth="1.8"
                  strokeDasharray="5 5"
                />
                <path d={areaPath} fill="url(#anAccentArea)" />
                <path
                  d={primaryPath}
                  fill="none"
                  stroke="var(--adm-accent)"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />

                {primaryPoints.map((pt, idx) => {
                  const isActive = hoveredIdx === idx;
                  return (
                    <g key={pt.label}>
                      <text x={pt.x} y={chartH - 6} textAnchor="middle" className="adm-chart-axis-text">
                        {pt.label}
                      </text>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isActive ? 5.5 : 3.5}
                        fill={isActive ? '#FFFFFF' : 'var(--adm-accent)'}
                        stroke="var(--adm-accent)"
                        strokeWidth="2"
                        style={{ cursor: 'pointer' }}
                        onMouseEnter={() => setHoveredIdx(idx)}
                        onMouseLeave={() => setHoveredIdx(null)}
                      />
                    </g>
                  );
                })}
              </svg>
            </div>
          </section>

          {/* Chart 2: How Long Deliveries Take Histogram */}
          <section className="adm-glass-card adm-an-panel" aria-label="How long deliveries take">
            <div className="adm-v2-card-head">
              <div>
                <h2 className="adm-v2-card-title">How long deliveries take</h2>
                <p className="adm-v2-card-sub">Distribution across campus dispatch times</p>
              </div>
              <span className="adm-dispatch-stage-tag">81% under 16m</span>
            </div>

            <div className="adm-duration-bars">
              {DELIVERY_DURATION_BUCKETS.map((b) => (
                <div key={b.range} className="adm-duration-col">
                  <span className="adm-duration-pct adm-num">{b.pct}%</span>
                  <div className="adm-duration-track">
                    <div
                      className="adm-duration-fill"
                      style={{ height: `${Math.max(16, b.pct * 2.4)}%` }}
                    />
                  </div>
                  <strong>{b.range}</strong>
                  <small className="adm-num">{b.orders}</small>
                </div>
              ))}
            </div>
          </section>

          {/* Chart 3: On-Time by Hub */}
          <section className="adm-glass-card adm-an-panel" aria-label="On-time delivery by hub">
            <div className="adm-v2-card-head">
              <div>
                <h2 className="adm-v2-card-title">On-time by hub</h2>
                <p className="adm-v2-card-sub">Campus drop-off SLA performance</p>
              </div>
            </div>

            <div className="adm-channel-bars">
              {HUB_SLA_METRICS.map((hub) => (
                <div key={hub.hub} className="adm-channel-row">
                  <div className="adm-channel-meta">
                    <span>{hub.hub}</span>
                    <strong className="adm-num">
                      {hub.onTimePct}% · {hub.avgMin}m
                    </strong>
                  </div>
                  <div className="adm-channel-track">
                    <div
                      className="adm-channel-fill adm-channel-fill--accent"
                      style={{ width: `${hub.onTimePct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Chart 4: When People Order 7x16 Heatmap Matrix matching video */}
          <section className="adm-glass-card adm-an-panel" aria-label="When people order heatmap">
            <div className="adm-v2-card-head">
              <div>
                <h2 className="adm-v2-card-title">When people order</h2>
                <p className="adm-v2-card-sub">
                  {hoveredHeat
                    ? `${hoveredHeat.day} at ${hoveredHeat.hour} · Intensity level ${hoveredHeat.level}/4`
                    : 'Hourly order heatmap by day of week'}
                </p>
              </div>
              <div className="adm-heat-legend" aria-hidden="true">
                <span>Less</span>
                {[0, 1, 2, 3, 4].map((lvl) => (
                  <span key={lvl} className={`adm-heat-cell adm-heat-cell--${lvl}`} />
                ))}
                <span>Peak</span>
              </div>
            </div>

            <div className="adm-heatmap-wrap">
              <div className="adm-heatmap-hours">
                <span />
                {ORDER_HEATMAP_HOURS.map((hr, idx) => (
                  <span key={hr}>{idx % 3 === 0 ? hr : ''}</span>
                ))}
              </div>

              {ORDER_HEATMAP_MATRIX.map((row) => (
                <div key={row.day} className="adm-heatmap-row">
                  <span className="adm-heatmap-day">{row.day}</span>
                  {row.values.map((lvl, i) => {
                    const hr = ORDER_HEATMAP_HOURS[i];
                    return (
                      <button
                        key={`${row.day}-${hr}`}
                        type="button"
                        aria-label={`${row.day} ${hr}: order volume level ${lvl} of 4`}
                        onMouseEnter={() => setHoveredHeat({ day: row.day, hour: hr, level: lvl })}
                        onFocus={() => setHoveredHeat({ day: row.day, hour: hr, level: lvl })}
                        className={`adm-heat-cell adm-heat-cell--${lvl}`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === 'sales' && (
        <section className="adm-glass-card adm-an-panel">
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Client</th>
                  <th>Partner</th>
                  <th>Campus Drop-off</th>
                  <th>Gross</th>
                  <th>Blou Fee</th>
                  <th>Status</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {filteredSales.map((sale) => (
                  <tr key={sale.id}>
                    <td className="adm-num">
                      <strong>{sale.orderCode}</strong>
                    </td>
                    <td>{sale.clientName}</td>
                    <td>{sale.partnerName}</td>
                    <td>{sale.campusDropoff}</td>
                    <td className="adm-num">{sale.amount.toFixed(2)} zł</td>
                    <td className="adm-num">{sale.commission.toFixed(2)} zł</td>
                    <td>
                      <span
                        className={`adm-status-chip ${
                          sale.paymentStatus === 'Paid'
                            ? 'adm-status-chip--ok'
                            : 'adm-status-chip--warn'
                        }`}
                      >
                        {sale.paymentStatus}
                      </span>
                    </td>
                    <td className="adm-td-sub">{sale.timestamp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'clients' && (
        <section className="adm-glass-card adm-an-panel">
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Student / Client</th>
                  <th>Campus Zone</th>
                  <th>Orders</th>
                  <th>Lifetime Spend</th>
                  <th>Last Order</th>
                  <th>Tier</th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.map((client) => (
                  <tr key={client.id}>
                    <td>
                      <strong>{client.name}</strong>
                      <div className="adm-td-sub">{client.email}</div>
                    </td>
                    <td>{client.campusZone}</td>
                    <td className="adm-num">{client.ordersCount}</td>
                    <td className="adm-num">{client.totalSpent} zł</td>
                    <td className="adm-td-sub">{client.lastOrderAt}</td>
                    <td>
                      <span
                        className={`adm-status-chip ${
                          client.status === 'VIP' ? 'adm-status-chip--ok' : 'adm-status-chip--neutral'
                        }`}
                      >
                        {client.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'drivers' && (
        <section className="adm-glass-card adm-an-panel">
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Courier</th>
                  <th>Vehicle</th>
                  <th>Assigned Zone</th>
                  <th>Completed Today</th>
                  <th>Active Runs</th>
                  <th>On-Time Rate</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {drivers.map((drv) => (
                  <tr key={drv.id}>
                    <td>
                      <strong>{drv.name}</strong>
                    </td>
                    <td>{drv.vehicle}</td>
                    <td>{drv.zone}</td>
                    <td className="adm-num">{drv.completedToday}</td>
                    <td className="adm-num">{drv.activeRuns}</td>
                    <td className="adm-num">{drv.onTimeRate}</td>
                    <td>
                      <span className="adm-status-chip adm-status-chip--ok">{drv.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

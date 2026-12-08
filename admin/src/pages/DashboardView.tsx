import { useMemo, useState } from 'react';
import { useAdminData } from '../context/adminDataCore';
import { RANGE_SNAPSHOTS, type AdminSection, type TimeRange } from '../data/mockAdminData';

interface DashboardViewProps {
  onNavigate: (section: AdminSection) => void;
}

const CHART_SERIES: Record<
  TimeRange,
  { labels: string[]; primary: number[]; compare: number[]; yMax: number; yTicks: number[] }
> = {
  Week: {
    labels: [
      'Mon AM', 'Mon PM', 'Tue AM', 'Tue PM', 'Wed AM', 'Wed PM', 'Thu AM',
      'Thu PM', 'Fri AM', 'Fri PM', 'Sat AM', 'Sat PM', 'Sun AM', 'Sun PM',
    ],
    primary: [4800, 5600, 6900, 6100, 7400, 6500, 9200, 8100, 11400, 9800, 8700, 10200, 9500, 11100],
    compare: [4100, 4700, 5400, 5200, 6100, 5800, 7200, 6900, 8600, 7900, 7400, 8300, 8000, 8900],
    yMax: 12000,
    yTicks: [12000, 8000, 4000],
  },
  Month: {
    labels: [
      '1 Dec', '3 Dec', '5 Dec', '7 Dec', '9 Dec', '11 Dec', '13 Dec',
      '15 Dec', '17 Dec', '19 Dec', '21 Dec', '23 Dec', '25 Dec', '27 Dec',
    ],
    primary: [16400, 21200, 24800, 19600, 22400, 28200, 25100, 31400, 35200, 29800, 27600, 33800, 31200, 37600],
    compare: [14200, 16800, 19200, 17400, 18900, 22400, 21100, 24800, 26900, 25100, 23800, 27400, 26800, 30400],
    yMax: 40000,
    yTicks: [40000, 26000, 12000],
  },
  Quarter: {
    labels: [
      'Oct 1', 'Oct 8', 'Oct 15', 'Oct 22', 'Nov 1', 'Nov 8', 'Nov 15',
      'Nov 22', 'Dec 1', 'Dec 5', 'Dec 10', 'Dec 15', 'Dec 20', 'Dec 27',
    ],
    primary: [46000, 58200, 68400, 54200, 61800, 79200, 71400, 89600, 102400, 88200, 82400, 99800, 93200, 114800],
    compare: [39000, 46500, 53200, 48800, 52400, 63400, 59800, 71200, 78400, 72800, 69400, 81200, 77400, 91200],
    yMax: 120000,
    yTicks: [120000, 80000, 40000],
  },
};

function formatPln(amount: number): string {
  return `${Math.round(amount).toLocaleString('pl-PL')} zł`;
}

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

export function DashboardView({ onNavigate }: DashboardViewProps) {
  const { timeRange, setTimeRange, partners, adminOrders, moveOrderStage } = useAdminData();

  const [showCompare, setShowCompare] = useState(true);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const snapshot = RANGE_SNAPSHOTS[timeRange];
  const progressPct = Math.min(100, Math.round((snapshot.revenue / snapshot.target) * 100));
  const dailyAvg = Math.round(snapshot.revenue / (timeRange === 'Week' ? 7 : timeRange === 'Month' ? 28 : 84));

  const activePartners = useMemo(() => partners.filter((p) => p.status === 'Active'), [partners]);
  const spotlightPartners = useMemo(() => {
    const pending = partners.filter((p) => p.status !== 'Active');
    return [...pending, ...activePartners].slice(0, 3);
  }, [partners, activePartners]);

  const toPackOrders = useMemo(
    () => adminOrders.filter((o) => o.stage === 'to_pack'),
    [adminOrders]
  );
  const packedCount = useMemo(
    () => adminOrders.filter((o) => o.stage === 'packed').length,
    [adminOrders]
  );
  const shippedCount = useMemo(
    () => adminOrders.filter((o) => o.stage === 'shipped').length,
    [adminOrders]
  );
  const inFlightCount = toPackOrders.length + packedCount + shippedCount;

  const series = CHART_SERIES[timeRange];
  const chartW = 640;
  const chartH = 200;
  const padL = 52;
  const padR = 16;
  const padT = 16;
  const padB = 30;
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

  const comparePoints = useMemo(
    () =>
      series.compare.map((val, idx) => ({
        x: padL + (idx / Math.max(1, series.compare.length - 1)) * innerW,
        y: padT + (1 - val / series.yMax) * innerH,
        val,
      })),
    [series, innerW, innerH]
  );

  const primaryPath = useMemo(() => buildSmoothPath(primaryPoints), [primaryPoints]);
  const areaPath = useMemo(() => {
    if (primaryPoints.length === 0) return '';
    const last = primaryPoints[primaryPoints.length - 1];
    const first = primaryPoints[0];
    const bottomY = (padT + innerH).toFixed(1);
    return `${primaryPath} L ${last.x.toFixed(1)} ${bottomY} L ${first.x.toFixed(1)} ${bottomY} Z`;
  }, [primaryPath, primaryPoints, innerH]);

  const comparePath = useMemo(() => buildSmoothPath(comparePoints), [comparePoints]);

  const activePoint = hoveredIdx !== null ? primaryPoints[hoveredIdx] : primaryPoints[primaryPoints.length - 1];

  const ringRadius = 38;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - progressPct / 100);

  const channelShares = useMemo(
    () => [
      {
        label: 'Web app',
        pct: 65,
        amount: Math.round(snapshot.revenue * 0.65),
        barClass: 'adm-channel-fill--blue',
      },
      {
        label: 'Campus kiosks',
        pct: 23,
        amount: Math.round(snapshot.revenue * 0.23),
        barClass: 'adm-channel-fill--cyan',
      },
      {
        label: 'Partner direct',
        pct: 12,
        amount: Math.round(snapshot.revenue * 0.12),
        barClass: 'adm-channel-fill--emerald',
      },
    ],
    [snapshot.revenue]
  );

  return (
    <div className="adm-v2-dash">
      {/* Top 2-Column Split: KPIs + Chart (Left) | Goal Ring + Live Orders (Right) */}
      <div className="adm-v2-top">
        <div className="adm-v2-left">
          {/* 3-Card KPI Strip with Mini Sparklines */}
          <div className="adm-v2-kpis">
            <article className="adm-glass-card adm-v2-kpi">
              <div className="adm-v2-kpi__info">
                <p className="adm-v2-kpi__label">Today&apos;s revenue</p>
                <strong className="adm-v2-kpi__val">{formatPln(snapshot.revenue)}</strong>
                <span className="adm-v2-kpi__delta adm-v2-kpi__delta--up">
                  ↗ {snapshot.growthPct} vs previous
                </span>
              </div>
              <svg viewBox="0 0 88 38" className="adm-spark" aria-hidden="true">
                <path
                  d="M2 28 C14 26, 20 18, 32 21 C44 24, 52 10, 66 13 C74 15, 80 6, 86 8"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </article>

            <article className="adm-glass-card adm-v2-kpi">
              <div className="adm-v2-kpi__info">
                <p className="adm-v2-kpi__label">Total Sales / Orders</p>
                <strong className="adm-v2-kpi__val">
                  {snapshot.totalSales.toLocaleString('pl-PL')}
                </strong>
                <span className="adm-v2-kpi__delta adm-v2-kpi__delta--up">
                  ↗ +18.6% vs previous
                </span>
              </div>
              <svg viewBox="0 0 88 38" className="adm-spark" aria-hidden="true">
                <path
                  d="M2 30 C16 28, 22 22, 34 19 C48 16, 56 20, 68 11 C76 6, 82 9, 86 5"
                  fill="none"
                  stroke="#2B7FFF"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </article>

            <article className="adm-glass-card adm-v2-kpi">
              <div className="adm-v2-kpi__info">
                <p className="adm-v2-kpi__label">Active Clientele</p>
                <strong className="adm-v2-kpi__val">
                  {snapshot.activeClients.toLocaleString('pl-PL')}
                </strong>
                <span className="adm-v2-kpi__delta adm-v2-kpi__delta--emerald">
                  • {activePartners.length} active partners
                </span>
              </div>
              <svg viewBox="0 0 88 38" className="adm-spark" aria-hidden="true">
                <path
                  d="M2 24 C16 24, 24 14, 36 16 C48 18, 56 26, 68 17 C76 11, 82 14, 86 10"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </article>
          </div>

          {/* Interactive Revenue Spline Chart Card */}
          <section className="adm-glass-card adm-v2-chart-card" aria-label="Revenue trend chart">
            <div className="adm-v2-chart-head">
              <div>
                <h2 className="adm-v2-card-title">Revenue</h2>
                <p className="adm-v2-card-sub">
                  Select the date range • {activePoint?.label}:{' '}
                  <strong>{formatPln(activePoint?.val ?? snapshot.revenue)}</strong>
                </p>
              </div>

              <div className="adm-v2-chart-controls">
                <div className="adm-range-seg" role="group" aria-label="Chart date range">
                  {(
                    [
                      { key: 'Week', label: 'This week' },
                      { key: 'Month', label: 'This month' },
                      { key: 'Quarter', label: 'Quarter' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setTimeRange(item.key)}
                      className={`adm-range-btn ${
                        timeRange === item.key ? 'adm-range-btn--active' : ''
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  aria-pressed={showCompare}
                  onClick={() => setShowCompare((c) => !c)}
                  className={`adm-compare-btn ${showCompare ? 'adm-compare-btn--active' : ''}`}
                >
                  Compare
                </button>
              </div>
            </div>

            <div className="adm-v2-svg-wrap">
              <svg viewBox={`0 0 ${chartW} ${chartH}`} className="adm-v2-svg" role="img" aria-label="Revenue spline area chart">
                <defs>
                  <linearGradient id="blouBlueArea" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#2B7FFF" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#2B7FFF" stopOpacity="0.01" />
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
                        stroke="rgba(255,255,255,0.08)"
                        strokeDasharray="4 4"
                      />
                      <text
                        x={padL - 10}
                        y={y + 4}
                        textAnchor="end"
                        className="adm-chart-axis-text"
                      >
                        {Math.round(tick / 1000)}k
                      </text>
                    </g>
                  );
                })}

                {showCompare && (
                  <path
                    d={comparePath}
                    fill="none"
                    stroke="rgba(56, 189, 248, 0.5)"
                    strokeWidth="2"
                    strokeDasharray="5 5"
                  />
                )}

                {hoveredIdx !== null && activePoint && (
                  <line
                    x1={activePoint.x}
                    y1={padT}
                    x2={activePoint.x}
                    y2={padT + innerH}
                    stroke="rgba(56, 189, 248, 0.35)"
                    strokeDasharray="3 3"
                  />
                )}

                <path d={areaPath} fill="url(#blouBlueArea)" />
                <path
                  d={primaryPath}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  className="adm-chart-line-glow"
                />

                {primaryPoints.map((pt, idx) => {
                  const isActive = hoveredIdx === idx;
                  const showLabel = idx % 2 === 0 || idx === primaryPoints.length - 1;
                  return (
                    <g key={pt.label}>
                      {showLabel && (
                        <text
                          x={pt.x}
                          y={chartH - 8}
                          textAnchor="middle"
                          className="adm-chart-axis-text"
                        >
                          {pt.label}
                        </text>
                      )}
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isActive ? 5.5 : 3.2}
                        fill={isActive ? '#FFFFFF' : '#38BDF8'}
                        stroke="#2B7FFF"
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
        </div>

        {/* Right Column: Goal Ring + Live Orders */}
        <div className="adm-v2-right">
          <section className="adm-glass-card adm-v2-goal-card" aria-label="December goal">
            <div className="adm-v2-goal-head">
              <div>
                <h2 className="adm-v2-card-title">December goal</h2>
                <p className="adm-v2-card-sub">Sales target</p>
              </div>
              <span className="adm-v2-dot-btn" aria-hidden="true">
                •••
              </span>
            </div>

            <div className="adm-v2-goal-body">
              <div className="adm-goal-ring-wrap">
                <svg viewBox="0 0 96 96" className="adm-goal-svg" aria-hidden="true">
                  <defs>
                    <linearGradient id="goalStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#38BDF8" />
                      <stop offset="100%" stopColor="#2B7FFF" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="48"
                    cy="48"
                    r={ringRadius}
                    fill="none"
                    stroke="rgba(255,255,255,0.09)"
                    strokeWidth="9"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r={ringRadius}
                    fill="none"
                    stroke="url(#goalStroke)"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    transform="rotate(-90 48 48)"
                  />
                </svg>
                <div className="adm-goal-center">
                  <strong>{progressPct}%</strong>
                  <span>of goal</span>
                </div>
              </div>

              <dl className="adm-goal-stats">
                <div>
                  <dt>Reached</dt>
                  <dd>{formatPln(snapshot.revenue)}</dd>
                </div>
                <div>
                  <dt>Daily average</dt>
                  <dd>{formatPln(dailyAvg)}</dd>
                </div>
                <div>
                  <dt>Target</dt>
                  <dd>{formatPln(snapshot.target)}</dd>
                </div>
              </dl>
            </div>
          </section>

          <section className="adm-glass-card adm-v2-live-card" aria-label="Live orders telemetry">
            <div className="adm-live-badge-row">
              <span className="adm-live-dot" aria-hidden="true" />
              <span className="adm-live-label">Live orders</span>
            </div>

            <div className="adm-live-count-row">
              <strong className="adm-live-num">{inFlightCount}</strong>
              <span>in transit &amp; kitchen</span>
            </div>

            <div className="adm-live-pills">
              <span>{toPackOrders.length} To pack</span>
              <span>{packedCount} Packed</span>
              <span>{shippedCount} Shipped</span>
            </div>

            <svg viewBox="0 0 240 46" className="adm-live-wave" aria-hidden="true" preserveAspectRatio="none">
              <defs>
                <linearGradient id="liveWaveArea" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#2B7FFF" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0 34 C28 32, 42 18, 72 22 C102 26, 124 8, 156 14 C188 20, 208 6, 240 10 L240 46 L0 46 Z"
                fill="url(#liveWaveArea)"
              />
              <path
                d="M0 34 C28 32, 42 18, 72 22 C102 26, 124 8, 156 14 C188 20, 208 6, 240 10"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>

            <div className="adm-live-foot">
              <span>Top origin</span>
              <strong>Dorm DS-1 · {activePartners.length} partners</strong>
            </div>
          </section>
        </div>
      </div>

      {/* Bottom 3-Column Row: Packing Queue | Active Partners | Where Sales Came From */}
      <div className="adm-v2-bottom">
        {/* 1. Packing Queue */}
        <section className="adm-glass-card adm-v2-list-card" aria-label="Packing queue">
          <div className="adm-v2-card-head">
            <div>
              <h2 className="adm-v2-card-title">Packing queue</h2>
              <p className="adm-v2-card-sub">Currently awaiting packing</p>
            </div>
            <button type="button" onClick={() => onNavigate('orders')} className="adm-glass-link-btn">
              Board →
            </button>
          </div>

          <div className="adm-queue-list">
            {toPackOrders.slice(0, 3).map((order) => (
              <div key={order.id} className="adm-queue-row">
                <div className="adm-queue-main">
                  <span className="adm-order-avatar" aria-hidden="true">
                    {order.customerInitials}
                  </span>
                  <div>
                    <strong>
                      {order.orderCode} · {order.customerName}
                    </strong>
                    <span>
                      {order.items.length} items · {order.partnerName}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => moveOrderStage(order.id, 'packed')}
                  className="adm-pack-btn"
                >
                  Pack
                </button>
              </div>
            ))}
            {toPackOrders.length === 0 && (
              <p className="adm-v2-card-sub">All orders packed! Check Packing board.</p>
            )}
          </div>
        </section>

        {/* 2. Active Partners */}
        <section className="adm-glass-card adm-v2-list-card" aria-label="Active Partners">
          <div className="adm-v2-card-head">
            <div>
              <h2 className="adm-v2-card-title">Active Partners</h2>
              <p className="adm-v2-card-sub">Contract &amp; operations queue</p>
            </div>
            <button type="button" onClick={() => onNavigate('partners')} className="adm-glass-link-btn">
              Partners →
            </button>
          </div>

          <div className="adm-queue-list">
            {spotlightPartners.map((partner) => (
              <div key={partner.id} className="adm-queue-row">
                <div className="adm-queue-main">
                  <span className="adm-order-avatar adm-order-avatar--amber" aria-hidden="true">
                    {partner.name[0]}
                  </span>
                  <div>
                    <strong>{partner.name}</strong>
                    <span>
                      {partner.status} · {partner.contractNumber}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('partners')}
                  className="adm-glass-chip-btn"
                >
                  {partner.status === 'Active' ? 'View' : 'Review'}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Where Sales Came From */}
        <section className="adm-glass-card adm-v2-list-card" aria-label="Where sales came from">
          <div className="adm-v2-card-head">
            <div>
              <h2 className="adm-v2-card-title">Where sales came from</h2>
              <p className="adm-v2-card-sub">Revenue split by channel</p>
            </div>
          </div>

          <div className="adm-channel-bars">
            {channelShares.map((ch) => (
              <div key={ch.label} className="adm-channel-row">
                <div className="adm-channel-meta">
                  <span>{ch.label}</span>
                  <strong className="adm-num">
                    {formatPln(ch.amount)} · {ch.pct}%
                  </strong>
                </div>
                <div className="adm-channel-track">
                  <div
                    className={`adm-channel-fill ${ch.barClass}`}
                    style={{ width: `${ch.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

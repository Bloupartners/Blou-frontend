import { useEffect, useMemo, useState, type DragEvent, type FormEvent } from 'react';
import { useAdminData } from '../context/adminDataCore';
import type { AdminOrderRecord, OrderChannel, OrderStage } from '../data/mockAdminData';

type OrdersTab = 'all' | 'board' | 'returns';

const BOARD_COLUMNS: { stage: OrderStage; label: string; dotClass: string }[] = [
  { stage: 'to_pack', label: 'To pack', dotClass: 'adm-stage-dot--blue' },
  { stage: 'packed', label: 'Packed', dotClass: 'adm-stage-dot--cyan' },
  { stage: 'shipped', label: 'Shipped', dotClass: 'adm-stage-dot--indigo' },
  { stage: 'delivered', label: 'Delivered', dotClass: 'adm-stage-dot--emerald' },
];

const STAGE_LABEL: Record<OrderStage, string> = {
  to_pack: 'To pack',
  packed: 'Packed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  returned: 'Returned',
};

const NEXT_STAGE_ACTION: Partial<Record<OrderStage, { next: OrderStage; label: string }>> = {
  to_pack: { next: 'packed', label: 'Pack →' },
  packed: { next: 'shipped', label: 'Ship →' },
  shipped: { next: 'delivered', label: 'Deliver ✓' },
};

function formatPln(amount: number): string {
  return `${amount.toFixed(2).replace('.', ',')} zł`;
}

function getStageBadgeClass(stage: OrderStage): string {
  if (stage === 'to_pack') return 'adm-stage-pill adm-stage-pill--amber';
  if (stage === 'packed') return 'adm-stage-pill adm-stage-pill--blue';
  if (stage === 'shipped') return 'adm-stage-pill adm-stage-pill--cyan';
  if (stage === 'delivered') return 'adm-stage-pill adm-stage-pill--emerald';
  return 'adm-stage-pill adm-stage-pill--danger';
}

export function OrdersView() {
  const { adminOrders, moveOrderStage, addAdminOrder, partners } = useAdminData();

  const [tab, setTab] = useState<OrdersTab>('board');
  const [search, setSearch] = useState('');
  const [channelFilter, setChannelFilter] = useState<'All' | OrderChannel>('All');
  const [stageFilter, setStageFilter] = useState<'all' | OrderStage>('all');

  const [dragOrderId, setDragOrderId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<OrderStage | null>(null);

  const [undoToast, setUndoToast] = useState<{
    orderId: string;
    orderCode: string;
    prevStage: OrderStage;
    nextStage: OrderStage;
  } | null>(null);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [partnerName, setPartnerName] = useState(partners[0]?.name || 'Bistro Sąsiedzkie');
  const [itemsText, setItemsText] = useState('1 × Fresh Poke Bowl, 1 × Lemonade');
  const [channel, setChannel] = useState<OrderChannel>('Web app');
  const [totalInput, setTotalInput] = useState('48');

  useEffect(() => {
    if (!undoToast) return;
    const timer = window.setTimeout(() => setUndoToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [undoToast]);

  const activeBoardCount = useMemo(
    () => adminOrders.filter((o) => o.stage !== 'returned' && o.stage !== 'delivered').length,
    [adminOrders]
  );

  const returnsOrders = useMemo(
    () => adminOrders.filter((o) => o.stage === 'returned'),
    [adminOrders]
  );

  const stageCounts = useMemo(() => {
    const counts: Record<'all' | OrderStage, number> = {
      all: adminOrders.length,
      to_pack: 0,
      packed: 0,
      shipped: 0,
      delivered: 0,
      returned: 0,
    };
    for (const o of adminOrders) {
      counts[o.stage] += 1;
    }
    return counts;
  }, [adminOrders]);

  const filteredAllOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return adminOrders.filter((order) => {
      if (channelFilter !== 'All' && order.channel !== channelFilter) return false;
      if (stageFilter !== 'all' && order.stage !== stageFilter) return false;
      if (!q) return true;
      return (
        order.orderCode.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.partnerName.toLowerCase().includes(q) ||
        order.items.some((item) => item.toLowerCase().includes(q))
      );
    });
  }, [adminOrders, search, channelFilter, stageFilter]);

  function performStageMove(order: AdminOrderRecord, nextStage: OrderStage) {
    if (order.stage === nextStage) return;
    const prevStage = order.stage;
    moveOrderStage(order.id, nextStage);
    setUndoToast({
      orderId: order.id,
      orderCode: order.orderCode,
      prevStage,
      nextStage,
    });
  }

  function handleDragStart(e: DragEvent<HTMLElement>, orderId: string) {
    setDragOrderId(orderId);
    e.dataTransfer.setData('text/plain', orderId);
    e.dataTransfer.effectAllowed = 'move';
  }

  function handleColumnDragOver(e: DragEvent<HTMLElement>, stage: OrderStage) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverStage !== stage) {
      setDragOverStage(stage);
    }
  }

  function handleColumnDrop(e: DragEvent<HTMLElement>, targetStage: OrderStage) {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain') || dragOrderId;
    setDragOverStage(null);
    setDragOrderId(null);
    if (!id) return;
    const order = adminOrders.find((o) => o.id === id);
    if (order) {
      performStageMove(order, targetStage);
    }
  }

  function handleExportCsv() {
    const headers = ['Order', 'Customer', 'Partner', 'Items', 'Placed', 'Channel', 'TotalPLN', 'Status'];
    const rows = adminOrders.map((o) => [
      o.orderCode,
      o.customerName,
      o.partnerName,
      o.items.join(' | '),
      o.placedLabel,
      o.channel,
      o.total.toFixed(2),
      STAGE_LABEL[o.stage],
    ]);
    const csv = [headers, ...rows]
      .map((line) => line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'blou-admin-orders.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleCreateSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!customerName.trim()) return;
    addAdminOrder({
      customerName,
      partnerName,
      itemsText,
      channel,
      total: Number(totalInput) || 38,
    });
    setCustomerName('');
    setShowCreateForm(false);
    setTab('board');
  }

  return (
    <div className="adm-orders-page">
      {/* Header Row matching video 00:00 / 00:05 */}
      <div className="adm-orders-header">
        <div>
          <h1 className="adm-orders-title">Orders</h1>
          <p className="adm-orders-sub">
            Every order in one place. Web app, Campus kiosks, Partner direct and catering.
          </p>
        </div>

        <div className="adm-orders-actions">
          <button type="button" onClick={handleExportCsv} className="adm-glass-btn">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
              <path
                d="M12 4V15M12 15L8 11M12 15L16 11M4 19.5H20"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Export
          </button>

          <button
            type="button"
            onClick={() => setShowCreateForm((v) => !v)}
            className="adm-blue-btn"
          >
            + New order
          </button>
        </div>
      </div>

      {/* Inline Quick Create Order Panel */}
      {showCreateForm && (
        <section className="adm-card adm-new-order-card" aria-label="Create new campus order">
          <div className="adm-card__top" style={{ marginBottom: '12px' }}>
            <h2 className="adm-card__title">Create campus order</h2>
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="adm-pill-btn adm-pill-btn--ghost adm-pill-btn--xs"
            >
              Close
            </button>
          </div>
          <form onSubmit={handleCreateSubmit} className="adm-inline-form" style={{ margin: 0 }}>
            <input
              type="text"
              placeholder="Customer name…"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="adm-input adm-input--compact"
              required
            />
            <select
              value={partnerName}
              onChange={(e) => setPartnerName(e.target.value)}
              className="adm-input adm-input--compact"
            >
              {partners.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Items (comma separated)…"
              value={itemsText}
              onChange={(e) => setItemsText(e.target.value)}
              className="adm-input adm-input--compact"
            />
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value as OrderChannel)}
              className="adm-input adm-input--compact"
            >
              <option value="Web app">Web app</option>
              <option value="Campus kiosk">Campus kiosk</option>
              <option value="Partner direct">Partner direct</option>
            </select>
            <input
              type="number"
              min="10"
              value={totalInput}
              onChange={(e) => setTotalInput(e.target.value)}
              className="adm-input adm-input--compact"
            />
            <button type="submit" className="adm-blue-btn">
              Add to To pack
            </button>
          </form>
        </section>
      )}

      {/* Underline Tab Bar */}
      <div className="adm-tabs-bar" role="tablist" aria-label="Orders workspace view">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'all'}
          onClick={() => setTab('all')}
          className={`adm-tab-link ${tab === 'all' ? 'adm-tab-link--active' : ''}`}
        >
          All orders
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'board'}
          onClick={() => setTab('board')}
          className={`adm-tab-link ${tab === 'board' ? 'adm-tab-link--active' : ''}`}
        >
          Packing board
          <span className="adm-tab-count">{activeBoardCount}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'returns'}
          onClick={() => setTab('returns')}
          className={`adm-tab-link ${tab === 'returns' ? 'adm-tab-link--active' : ''}`}
        >
          Returns
          <span className="adm-tab-count adm-tab-count--muted">{returnsOrders.length}</span>
        </button>
      </div>

      {/* Tab 1: Drag-and-Drop 4-Column Kanban Board */}
      {tab === 'board' && (
        <div className="adm-kanban-grid">
          {BOARD_COLUMNS.map((col) => {
            const colOrders = adminOrders.filter((o) => o.stage === col.stage);
            const isDropTarget = dragOverStage === col.stage;

            return (
              <section
                key={col.stage}
                onDragOver={(e) => handleColumnDragOver(e, col.stage)}
                onDragLeave={() => setDragOverStage((cur) => (cur === col.stage ? null : cur))}
                onDrop={(e) => handleColumnDrop(e, col.stage)}
                className={`adm-kanban-col ${isDropTarget ? 'adm-kanban-col--over' : ''}`}
                aria-label={`${col.label} column`}
              >
                <header className="adm-kanban-col__head">
                  <div className="adm-kanban-col__title">
                    <span className={`adm-stage-dot ${col.dotClass}`} aria-hidden="true" />
                    <h2>{col.label}</h2>
                    <span className="adm-kanban-count">{colOrders.length}</span>
                  </div>
                  <span className="adm-kanban-priority">
                    {col.stage === 'delivered' ? 'Done yesterday' : 'High priority'}
                  </span>
                </header>

                <div className="adm-kanban-col__body">
                  {colOrders.map((order) => {
                    const action = NEXT_STAGE_ACTION[order.stage];
                    return (
                      <article
                        key={order.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, order.id)}
                        onDragEnd={() => {
                          setDragOrderId(null);
                          setDragOverStage(null);
                        }}
                        className={`adm-order-card ${
                          dragOrderId === order.id ? 'adm-order-card--dragging' : ''
                        }`}
                      >
                        <div className="adm-order-card__top">
                          <strong className="adm-order-code">{order.orderCode}</strong>
                          <span className="adm-order-time">{order.placedLabel}</span>
                        </div>

                        <div className="adm-order-customer">
                          <span className="adm-order-avatar" aria-hidden="true">
                            {order.customerInitials}
                          </span>
                          <div>
                            <div className="adm-order-customer__name">{order.customerName}</div>
                            <div className="adm-order-customer__partner">{order.partnerName}</div>
                          </div>
                        </div>

                        <ul className="adm-order-items">
                          {order.items.map((item, idx) => (
                            <li key={`${order.id}-it-${idx}`}>{item}</li>
                          ))}
                        </ul>

                        <div className="adm-order-card__foot">
                          <div className="adm-order-card__price-row">
                            <strong className="adm-num">{formatPln(order.total)}</strong>
                            <span className="adm-channel-chip">{order.channel}</span>
                          </div>

                          {action && (
                            <button
                              type="button"
                              onClick={() => performStageMove(order, action.next)}
                              className="adm-move-btn"
                            >
                              {action.label}
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}

                  {colOrders.length === 0 && (
                    <div className="adm-drop-empty">Drop an order here</div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Tab 2: Full Orders Table */}
      {tab === 'all' && (
        <section className="adm-card adm-orders-table-card" aria-label="All orders table">
          <div className="adm-orders-filters-top">
            <input
              type="search"
              placeholder="Search by order #, customer or partner…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="adm-input adm-input--compact"
              style={{ flex: 1, minWidth: '220px' }}
            />
            <select
              aria-label="Filter by channel"
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value as 'All' | OrderChannel)}
              className="adm-input adm-input--compact"
              style={{ width: 'auto', minWidth: '150px' }}
            >
              <option value="All">All channels</option>
              <option value="Web app">Web app</option>
              <option value="Campus kiosk">Campus kiosk</option>
              <option value="Partner direct">Partner direct</option>
            </select>
          </div>

          <div className="adm-filter-pills" style={{ marginBottom: '14px' }}>
            {(['all', 'to_pack', 'packed', 'shipped', 'delivered', 'returned'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStageFilter(st)}
                className={`adm-chip ${stageFilter === st ? 'adm-chip--active' : ''}`}
              >
                {st === 'all' ? 'All' : STAGE_LABEL[st]} ({stageCounts[st]})
              </button>
            ))}
          </div>

          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>ORDER</th>
                  <th>CUSTOMER</th>
                  <th>ITEMS</th>
                  <th>PLACED</th>
                  <th>CHANNEL</th>
                  <th>TOTAL</th>
                  <th>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {filteredAllOrders.map((order) => {
                  const next = NEXT_STAGE_ACTION[order.stage];
                  return (
                    <tr key={order.id}>
                      <td className="adm-num">{order.orderCode}</td>
                      <td>
                        <div className="adm-table-person">
                          <span className="adm-order-avatar" aria-hidden="true">
                            {order.customerInitials}
                          </span>
                          <div>
                            <strong>{order.customerName}</strong>
                            <div className="adm-td-sub">{order.partnerName}</div>
                          </div>
                        </div>
                      </td>
                      <td>{order.items.join(', ')}</td>
                      <td className="adm-td-sub">{order.placedLabel}</td>
                      <td>
                        <span className="adm-channel-chip">{order.channel}</span>
                      </td>
                      <td className="adm-num">{formatPln(order.total)}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span className={getStageBadgeClass(order.stage)}>
                            {STAGE_LABEL[order.stage]}
                          </span>
                          {next && (
                            <button
                              type="button"
                              onClick={() => performStageMove(order, next.next)}
                              className="adm-move-btn"
                            >
                              {next.label}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Tab 3: Returns & Refunds */}
      {tab === 'returns' && (
        <section className="adm-card" aria-label="Returned orders">
          <div className="adm-card__top" style={{ marginBottom: '14px' }}>
            <h2 className="adm-card__title">Returned &amp; Refunded Orders</h2>
            <span className="adm-kanban-count">{returnsOrders.length}</span>
          </div>

          {returnsOrders.length === 0 ? (
            <p className="adm-td-sub">No returned orders.</p>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>ORDER</th>
                    <th>CUSTOMER</th>
                    <th>PARTNER</th>
                    <th>ITEMS</th>
                    <th>TOTAL</th>
                    <th>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {returnsOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="adm-num">{order.orderCode}</td>
                      <td>{order.customerName}</td>
                      <td>{order.partnerName}</td>
                      <td>{order.items.join(', ')}</td>
                      <td className="adm-num">{formatPln(order.total)}</td>
                      <td>
                        <button
                          type="button"
                          onClick={() => performStageMove(order, 'to_pack')}
                          className="adm-move-btn"
                        >
                          Reopen to pack →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Floating Glass Undo Toast */}
      {undoToast && (
        <div className="adm-undo-toast" role="status" aria-live="polite">
          <span>
            <strong>{undoToast.orderCode}</strong> moved to {STAGE_LABEL[undoToast.nextStage]}
          </span>
          <button
            type="button"
            onClick={() => {
              moveOrderStage(undoToast.orderId, undoToast.prevStage);
              setUndoToast(null);
            }}
            className="adm-undo-btn"
          >
            Undo
          </button>
        </div>
      )}
    </div>
  );
}

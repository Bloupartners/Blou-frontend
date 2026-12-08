import { useMemo, useState } from 'react';
import { useAdminData } from '../context/adminDataCore';
import { RANGE_SNAPSHOTS } from '../data/mockAdminData';

type DataTab = 'sales' | 'clients' | 'drivers';

export function DataSalesView() {
  const { timeRange, sales, clients, drivers } = useAdminData();
  const [tab, setTab] = useState<DataTab>('sales');
  const [query, setQuery] = useState('');

  const snapshot = RANGE_SNAPSHOTS[timeRange];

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
      <div className="adm-kpi-strip">
        <div className="adm-card adm-card--coral-stat">
          <span>Gross Revenue ({timeRange})</span>
          <strong>{snapshot.revenue.toLocaleString('pl-PL')} zł</strong>
        </div>
        <div className="adm-card adm-card--stat">
          <span>Total Sales Count</span>
          <strong>{snapshot.totalSales.toLocaleString('pl-PL')}</strong>
        </div>
        <div className="adm-card adm-card--stat">
          <span>Active Clientele</span>
          <strong>{snapshot.activeClients.toLocaleString('pl-PL')}</strong>
        </div>
        <div className="adm-card adm-card--stat">
          <span>Avg Order Value</span>
          <strong>{snapshot.avgOrderValue.toFixed(2).replace('.', ',')} zł</strong>
        </div>
      </div>

      <section className="adm-card">
        <div className="adm-toolbar">
          <div className="adm-filter-pills">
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

          <div className="adm-toolbar__right">
            <input
              type="search"
              placeholder="Search sales, clients, zones…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="adm-input adm-input--compact"
            />
            <button type="button" onClick={exportCsv} className="adm-pill-btn adm-pill-btn--dark">
              Export CSV
            </button>
          </div>
        </div>

        {tab === 'sales' && (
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
        )}

        {tab === 'clients' && (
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
        )}

        {tab === 'drivers' && (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Courier</th>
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
        )}
      </section>
    </div>
  );
}

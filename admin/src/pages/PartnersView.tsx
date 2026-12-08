import { useMemo, useState, type FormEvent } from 'react';
import { useAdminData } from '../context/adminDataCore';
import type { PartnerStatus } from '../data/mockAdminData';

const STATUS_FILTERS: ('All' | PartnerStatus)[] = ['All', 'Active', 'Pending Contract', 'Review'];

export function PartnersView() {
  const { partners, updatePartnerStatus, addPartner } = useAdminData();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | PartnerStatus>('All');
  const [showAdd, setShowAdd] = useState(false);

  const [name, setName] = useState('');
  const [nip, setNip] = useState('');
  const [address, setAddress] = useState('');
  const [category, setCategory] = useState('Lunch & Bowls');
  const [contactPerson, setContactPerson] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contractNumber, setContractNumber] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return partners.filter((p) => {
      const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.nip.toLowerCase().includes(q) ||
        p.contactPerson.toLowerCase().includes(q) ||
        p.contractNumber.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [partners, query, statusFilter]);

  function handleAdd(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim() || !nip.trim()) return;
    addPartner({ name, nip, address, category, contactPerson, contactEmail, contractNumber });
    setName('');
    setNip('');
    setAddress('');
    setCategory('Lunch & Bowls');
    setContactPerson('');
    setContactEmail('');
    setContractNumber('');
    setShowAdd(false);
  }

  return (
    <div className="adm-stack">
      <div className="adm-kpi-strip">
        <div className="adm-card adm-card--coral-stat">
          <span>Active Partners</span>
          <strong>{partners.filter((p) => p.status === 'Active').length}</strong>
        </div>
        <div className="adm-card adm-card--stat">
          <span>Pending Contract Check</span>
          <strong>{partners.filter((p) => p.status === 'Pending Contract').length}</strong>
        </div>
        <div className="adm-card adm-card--stat">
          <span>Under Review</span>
          <strong>{partners.filter((p) => p.status === 'Review').length}</strong>
        </div>
        <div className="adm-card adm-card--stat">
          <span>Total Monthly Partner Rev</span>
          <strong>
            {partners
              .reduce((sum, p) => sum + p.monthlyRevenue, 0)
              .toLocaleString('pl-PL')}{' '}
            zł
          </strong>
        </div>
      </div>

      <section className="adm-card">
        <div className="adm-toolbar">
          <div className="adm-filter-pills">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setStatusFilter(f)}
                className={`adm-chip ${statusFilter === f ? 'adm-chip--active' : ''}`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="adm-toolbar__right">
            <input
              type="search"
              placeholder="Filter partners by name, NIP, contract…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="adm-input adm-input--compact"
            />
            <button
              type="button"
              onClick={() => setShowAdd((s) => !s)}
              className="adm-pill-btn adm-pill-btn--dark"
            >
              {showAdd ? 'Close form' : '+ Add partner'}
            </button>
          </div>
        </div>

        {showAdd && (
          <form onSubmit={handleAdd} className="adm-inline-form">
            <input
              placeholder="Restaurant / company name…"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="adm-input"
              required
            />
            <input
              placeholder="NIP (e.g. 525-000-00-00)…"
              value={nip}
              onChange={(e) => setNip(e.target.value)}
              className="adm-input"
              required
            />
            <input
              placeholder="Address…"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="adm-input"
            />
            <input
              placeholder="Category (e.g. Lunch & Bowls)…"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="adm-input"
            />
            <input
              placeholder="Contact person…"
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              className="adm-input"
            />
            <input
              type="email"
              placeholder="Email…"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="adm-input"
            />
            <input
              placeholder="Contract #…"
              value={contractNumber}
              onChange={(e) => setContractNumber(e.target.value)}
              className="adm-input"
            />
            <button type="submit" className="adm-pill-btn adm-pill-btn--coral">
              Save partner
            </button>
          </form>
        )}

        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Partner &amp; Category</th>
                <th>NIP &amp; Contract</th>
                <th>Contact</th>
                <th>Orders</th>
                <th>Revenue / mo</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td>
                    <strong>{p.name}</strong>
                    <div className="adm-td-sub">
                      {p.category} · {p.address}
                    </div>
                  </td>
                  <td>
                    <span>{p.nip}</span>
                    <div className="adm-td-sub">{p.contractNumber}</div>
                  </td>
                  <td>
                    <span>{p.contactPerson}</span>
                    <div className="adm-td-sub">{p.contactEmail}</div>
                  </td>
                  <td className="adm-num">{p.ordersCount.toLocaleString('pl-PL')}</td>
                  <td className="adm-num">{p.monthlyRevenue.toLocaleString('pl-PL')} zł</td>
                  <td>
                    <span
                      className={`adm-status-chip ${
                        p.status === 'Active'
                          ? 'adm-status-chip--ok'
                          : p.status === 'Pending Contract'
                            ? 'adm-status-chip--warn'
                            : 'adm-status-chip--neutral'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td>
                    {p.status !== 'Active' ? (
                      <button
                        type="button"
                        onClick={() => updatePartnerStatus(p.id, 'Active')}
                        className="adm-pill-btn adm-pill-btn--coral adm-pill-btn--xs"
                      >
                        Approve contract
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => updatePartnerStatus(p.id, 'Review')}
                        className="adm-pill-btn adm-pill-btn--ghost adm-pill-btn--xs"
                      >
                        Pause / review
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

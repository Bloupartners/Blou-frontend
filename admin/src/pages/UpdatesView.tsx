import { useMemo, useState } from 'react';
import { useAdminData } from '../context/adminDataCore';
import type { UpdateKind } from '../data/mockAdminData';

const KIND_FILTERS: ('All' | UpdateKind)[] = ['All', 'Contract', 'Report', 'Alert', 'System'];

export function UpdatesView() {
  const { updates, toggleUpdateSaved } = useAdminData();
  const [kindFilter, setKindFilter] = useState<'All' | UpdateKind>('All');
  const [onlySaved, setOnlySaved] = useState(false);

  const visible = useMemo(() => {
    return updates.filter((u) => {
      const matchesKind = kindFilter === 'All' || u.kind === kindFilter;
      const matchesSaved = !onlySaved || u.saved;
      return matchesKind && matchesSaved;
    });
  }, [updates, kindFilter, onlySaved]);

  const collections = useMemo(() => {
    const map = new Map<string, number>();
    updates.forEach((u) => map.set(u.collection, (map.get(u.collection) || 0) + 1));
    return Array.from(map.entries());
  }, [updates]);

  return (
    <div className="adm-updates-layout">
      <div className="adm-stack">
        <div className="adm-toolbar">
          <div className="adm-filter-pills">
            {KIND_FILTERS.map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => setKindFilter(kind)}
                className={`adm-chip ${kindFilter === kind ? 'adm-chip--active' : ''}`}
              >
                {kind}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setOnlySaved((s) => !s)}
            className={`adm-chip ${onlySaved ? 'adm-chip--active' : ''}`}
          >
            {onlySaved ? 'Showing saved only' : 'Show saved only'}
          </button>
        </div>

        <div className="adm-updates-grid">
          {visible.map((item) => (
            <article key={item.id} className="adm-card adm-update-card">
              <div className={`adm-update-banner adm-update-banner--${item.tone}`}>
                <span className="adm-update-kind">{item.kind}</span>
                {item.highlight && <strong>{item.highlight}</strong>}
              </div>

              <div className="adm-update-body">
                <h3 className="adm-update-title">{item.title}</h3>
                <p className="adm-update-summary">{item.summary}</p>
              </div>

              <div className="adm-update-foot">
                <span className="adm-td-sub">{item.meta}</span>
                <button
                  type="button"
                  onClick={() => toggleUpdateSaved(item.id)}
                  className={`adm-pill-btn adm-pill-btn--xs ${
                    item.saved ? 'adm-pill-btn--coral' : 'adm-pill-btn--ghost'
                  }`}
                >
                  {item.saved ? 'Saved ★' : 'Save'}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      <aside className="adm-card adm-collections-panel">
        <h2 className="adm-card__title">Collections</h2>
        <div className="adm-collections-list">
          {collections.map(([name, count]) => (
            <div key={name} className="adm-collection-row">
              <strong>{name}</strong>
              <span className="adm-count-badge">{count}</span>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}

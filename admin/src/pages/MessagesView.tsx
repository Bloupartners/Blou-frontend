import { useMemo, useState, type FormEvent } from 'react';
import { useAdminData } from '../context/adminDataCore';

export function MessagesView() {
  const { threads, sendMessage, markThreadRead, markAllMessagesRead } = useAdminData();
  const [selectedId, setSelectedId] = useState(threads[0]?.id || '');
  const [threadSearch, setThreadSearch] = useState('');
  const [draft, setDraft] = useState('');

  const filteredThreads = useMemo(() => {
    const q = threadSearch.trim().toLowerCase();
    if (!q) return threads;
    return threads.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.company.toLowerCase().includes(q) ||
        t.role.toLowerCase().includes(q)
    );
  }, [threads, threadSearch]);

  const activeThread = useMemo(
    () => threads.find((t) => t.id === selectedId) || threads[0],
    [threads, selectedId]
  );

  function handleSend(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!activeThread || !draft.trim()) return;
    sendMessage(activeThread.id, draft);
    setDraft('');
  }

  return (
    <div className="adm-msg-shell">
      {/* Left Thread List */}
      <aside className="adm-card adm-msg-list">
        <div className="adm-card__top">
          <h2 className="adm-card__title">Inbox</h2>
          <button type="button" onClick={markAllMessagesRead} className="adm-text-link">
            Mark all read
          </button>
        </div>

        <input
          type="search"
          placeholder="Search people or partners…"
          value={threadSearch}
          onChange={(e) => setThreadSearch(e.target.value)}
          className="adm-input"
        />

        <div className="adm-thread-items">
          {filteredThreads.map((t) => {
            const isSel = activeThread?.id === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setSelectedId(t.id);
                  markThreadRead(t.id);
                }}
                className={`adm-thread-btn ${isSel ? 'adm-thread-btn--active' : ''}`}
              >
                <div className="adm-mini-avatar">
                  {t.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')}
                </div>
                <div className="adm-thread-btn__meta">
                  <strong>{t.name}</strong>
                  <span>{t.company}</span>
                </div>
                {t.unreadCount > 0 && <span className="adm-unread-pill">{t.unreadCount}</span>}
              </button>
            );
          })}
        </div>
      </aside>

      {/* Center Active Chat */}
      <section className="adm-card adm-msg-chat">
        {activeThread && (
          <>
            <div className="adm-msg-chat__head">
              <div>
                <strong>{activeThread.name}</strong>
                <span>{activeThread.role}</span>
              </div>
              <span className="adm-status-chip adm-status-chip--ok">
                {activeThread.linkedStatus}
              </span>
            </div>

            <div className="adm-msg-stream">
              {activeThread.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`adm-bubble-wrap ${
                    msg.sender === 'admin' ? 'adm-bubble-wrap--out' : ''
                  }`}
                >
                  <div
                    className={`adm-bubble ${
                      msg.sender === 'admin' ? 'adm-bubble--coral' : 'adm-bubble--in'
                    }`}
                  >
                    <p>{msg.text}</p>
                    {msg.attachment && (
                      <div className="adm-attachment-chip">
                        <strong>{msg.attachment.name}</strong>
                        <span>{msg.attachment.size}</span>
                      </div>
                    )}
                  </div>
                  <small className="adm-bubble-time">{msg.time}</small>
                </div>
              ))}
            </div>

            <form onSubmit={handleSend} className="adm-msg-compose">
              <input
                type="text"
                placeholder={`Message ${activeThread.name}…`}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                className="adm-input"
              />
              <button type="submit" className="adm-pill-btn adm-pill-btn--coral">
                Send →
              </button>
            </form>
          </>
        )}
      </section>

      {/* Right Context Sidebar */}
      {activeThread && (
        <aside className="adm-card adm-msg-context">
          <div className="adm-msg-profile">
            <div className="adm-mini-avatar adm-mini-avatar--lg">
              {activeThread.name
                .split(' ')
                .map((n) => n[0])
                .join('')}
            </div>
            <strong>{activeThread.name}</strong>
            <span>{activeThread.role}</span>
            <small>{activeThread.email}</small>
          </div>

          <div className="adm-context-box">
            <p className="adm-card__eyebrow">{activeThread.linkedLabel}</p>
            <strong className="adm-context-val">{activeThread.linkedAmount}</strong>
            <span className="adm-status-chip adm-status-chip--neutral">
              {activeThread.linkedStatus}
            </span>
          </div>
        </aside>
      )}
    </div>
  );
}

import { useMemo, useState, type FormEvent } from 'react';
import { useAdminData } from '../context/adminDataCore';
import type { TaskBucket, TaskCategory, TaskPriority } from '../data/mockAdminData';

const CATEGORY_FILTERS: ('All' | TaskCategory)[] = [
  'All',
  'Contracts',
  'Payouts',
  'Operations',
  'Support',
];

const BUCKET_META: { id: TaskBucket; label: string }[] = [
  { id: 'overdue', label: 'Overdue' },
  { id: 'today', label: 'Today' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'completed', label: 'Completed' },
];

export function TasksView() {
  const { tasks, toggleTask, addTask } = useAdminData();
  const [catFilter, setCatFilter] = useState<'All' | TaskCategory>('All');
  const [showNew, setShowNew] = useState(false);

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState<TaskCategory>('Contracts');
  const [priority, setPriority] = useState<TaskPriority>('High');
  const [bucket, setBucket] = useState<TaskBucket>('today');

  const visibleTasks = useMemo(() => {
    if (catFilter === 'All') return tasks;
    return tasks.filter((t) => t.category === catFilter);
  }, [tasks, catFilter]);

  const counts = useMemo(
    () => ({
      today: tasks.filter((t) => t.bucket === 'today' && !t.completed).length,
      overdue: tasks.filter((t) => t.bucket === 'overdue' && !t.completed).length,
      upcoming: tasks.filter((t) => t.bucket === 'upcoming' && !t.completed).length,
      completed: tasks.filter((t) => t.completed).length,
    }),
    [tasks]
  );

  function handleCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!title.trim()) return;
    addTask({
      title,
      subtitle: subtitle || 'Admin operational follow-up',
      bucket,
      category,
      priority,
      dueLabel: bucket === 'today' ? 'Today' : bucket === 'upcoming' ? 'This week' : 'Now',
    });
    setTitle('');
    setSubtitle('');
    setShowNew(false);
  }

  return (
    <div className="adm-stack">
      <div className="adm-kpi-strip">
        <div className="adm-card adm-card--coral-stat">
          <span>Due today</span>
          <strong>{counts.today}</strong>
        </div>
        <div className="adm-card adm-card--stat">
          <span>Overdue</span>
          <strong>{counts.overdue}</strong>
        </div>
        <div className="adm-card adm-card--stat">
          <span>Upcoming</span>
          <strong>{counts.upcoming}</strong>
        </div>
        <div className="adm-card adm-card--stat">
          <span>Completed</span>
          <strong>{counts.completed}</strong>
        </div>
      </div>

      <div className="adm-toolbar">
        <div className="adm-filter-pills">
          {CATEGORY_FILTERS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`adm-chip ${catFilter === cat ? 'adm-chip--active' : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowNew((s) => !s)}
          className="adm-pill-btn adm-pill-btn--dark"
        >
          {showNew ? 'Close' : '+ New task'}
        </button>
      </div>

      {showNew && (
        <form onSubmit={handleCreate} className="adm-card adm-inline-form">
          <input
            placeholder="Task title…"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="adm-input"
            required
          />
          <input
            placeholder="Details or NIP / order reference…"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className="adm-input"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as TaskCategory)}
            className="adm-input"
          >
            <option value="Contracts">Contracts</option>
            <option value="Payouts">Payouts</option>
            <option value="Operations">Operations</option>
            <option value="Support">Support</option>
          </select>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            className="adm-input"
          >
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <select
            value={bucket}
            onChange={(e) => setBucket(e.target.value as TaskBucket)}
            className="adm-input"
          >
            <option value="today">Today</option>
            <option value="overdue">Overdue</option>
            <option value="upcoming">Upcoming</option>
          </select>
          <button type="submit" className="adm-pill-btn adm-pill-btn--coral">
            Add task
          </button>
        </form>
      )}

      <div className="adm-tasks-grid">
        {BUCKET_META.map((group) => {
          const items = visibleTasks.filter((t) => t.bucket === group.id);
          return (
            <section key={group.id} className="adm-card">
              <div className="adm-card__top">
                <h2 className="adm-card__title">
                  {group.label} <span className="adm-count-badge">{items.length}</span>
                </h2>
              </div>

              <div className="adm-task-list">
                {items.length === 0 ? (
                  <p className="adm-td-sub">No tasks in this bucket.</p>
                ) : (
                  items.map((task) => (
                    <label key={task.id} className="adm-task-row">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => toggleTask(task.id)}
                      />
                      <div className="adm-task-row__body">
                        <strong className={task.completed ? 'adm-line-through' : ''}>
                          {task.title}
                        </strong>
                        <span>{task.subtitle}</span>
                      </div>
                      <span
                        className={`adm-status-chip ${
                          task.priority === 'High'
                            ? 'adm-status-chip--warn'
                            : 'adm-status-chip--neutral'
                        }`}
                      >
                        {task.priority}
                      </span>
                      <span className="adm-td-sub">{task.dueLabel}</span>
                    </label>
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

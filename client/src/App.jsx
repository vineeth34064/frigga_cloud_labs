import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  ChevronDown,
  CircleHelp,
  Clock3,
  LayoutDashboard,
  ListFilter,
  LoaderCircle,
  Plus,
  Search,
  Sprout,
  Target,
  X,
} from 'lucide-react';

import Editor from './components/ApplicationEditor.jsx';
import { Badge, CompanyMark } from './components/ApplicationMarks.jsx';
import { api } from './lib/api.js';
import { statuses, today, dateLabel } from './lib/applications.js';

export default function App() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [sort, setSort] = useState('updated');
  const [view, setView] = useState('Overview');
  const [editor, setEditor] = useState(null);
  const [notice, setNotice] = useState('');
  const [help, setHelp] = useState(false);
  const addButton = useRef();
  const previousFocus = useRef();
  async function load() {
    setLoading(true);
    setError('');
    try {
      setApplications((await api()).applications);
    } catch {
      setError(
        'We couldn’t load your applications. Check that the API and MongoDB are running, then try again.',
      );
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 4500);
    return () => clearTimeout(timer);
  }, [notice]);
  function openEditor(value) {
    previousFocus.current = document.activeElement;
    setEditor(value);
  }
  function closeEditor() {
    setEditor(null);
    requestAnimationFrame(() => {
      const target = previousFocus.current;
      if (target?.isConnected) target.focus();
      else addButton.current?.focus();
    });
  }
  async function save(form, id) {
    const data = await api(id ? '/' + id : '', {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(form),
    });
    setApplications((old) => [
      data.application,
      ...old.filter((a) => a._id !== id),
    ]);
    closeEditor();
    setNotice(
      id ? 'Application updated' : 'Application added. A new possibility!',
    );
  }
  async function remove(id) {
    await api('/' + id, { method: 'DELETE' });
    setApplications((old) => old.filter((a) => a._id !== id));
    closeEditor();
    setNotice('Application deleted');
  }
  const active = applications.filter(
    (a) => !['Saved', 'Closed'].includes(a.status),
  );
  const followUps = applications
    .filter((a) => a.followUpDate && !['Closed', 'Offer'].includes(a.status))
    .sort((a, b) => a.followUpDate.localeCompare(b.followUpDate));
  const filtered = applications
    .filter(
      (a) =>
        (filter === 'All' || a.status === filter) &&
        `${a.company} ${a.role} ${a.location}`
          .toLowerCase()
          .includes(query.toLowerCase()) &&
        (view !== 'Follow-ups' ||
          (a.followUpDate && !['Closed', 'Offer'].includes(a.status))),
    )
    .sort((a, b) =>
      sort === 'company'
        ? a.company.localeCompare(b.company)
        : sort === 'followup'
          ? (a.followUpDate || '9999').localeCompare(b.followUpDate || '9999')
          : b.updatedAt.localeCompare(a.updatedAt),
    );
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="Launchpad home">
          <span className="brand-icon">
            <Sprout size={26} />
          </span>
          launchpad<span className="brand-dot">.</span>
        </a>
        <div className="workspace-label">PERSONAL WORKSPACE</div>
        <nav aria-label="Main navigation">
          {[
            [LayoutDashboard, 'Overview'],
            [BriefcaseBusiness, 'Applications'],
            [CalendarDays, 'Follow-ups'],
          ].map(([Icon, label]) => (
            <button
              key={label}
              className={view === label ? 'nav-item active' : 'nav-item'}
              onClick={() => {
                setView(label);
                setFilter('All');
                setQuery('');
                if (label === 'Follow-ups') setSort('followup');
              }}
            >
              <Icon size={19} />
              {label}
              {label === 'Applications' && (
                <span className="nav-count">{applications.length}</span>
              )}
              {label === 'Follow-ups' &&
                followUps.some((a) => a.followUpDate <= today()) && (
                  <span className="nav-dot" />
                )}
            </button>
          ))}
        </nav>
        <div className="sidebar-tip">
          <span className="tip-icon">
            <Sprout size={22} />
          </span>
          <h3>
            Small steps.
            <br />
            Big possibilities.
          </h3>
          <p>Your next chapter starts with showing up.</p>
          <span className="tip-line" />
        </div>
        <button className="help-button" onClick={() => setHelp(!help)}>
          <CircleHelp size={18} />
          Quick guide
          <ArrowUpRight size={15} />
        </button>
        <div className="profile">
          <span className="avatar">Y</span>
          <div>
            <strong>Your workspace</strong>
            <small>Personal application tracker</small>
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <span>
            Workspace <span className="slash">/</span> <strong>{view}</strong>
          </span>
          <span className="local-label">
            <span />
            Local workspace
          </span>
        </header>
        <main>
          <div className="page-heading">
            <div>
              <div className="eyebrow">
                A LITTLE ORGANIZATION. A LOT OF POSSIBILITY.
              </div>
              <h1>
                {view === 'Overview'
                  ? 'Your next chapter starts here.'
                  : view === 'Applications'
                    ? 'Every opportunity, in one place.'
                    : 'Keep the conversation going.'}
              </h1>
              <p className="subtitle">
                {view === 'Follow-ups'
                  ? 'A thoughtful follow-up can open the next door.'
                  : 'Keep track of your applications. Focus on what comes next.'}
              </p>
            </div>
            <button
              ref={addButton}
              className="primary-button add-button"
              onClick={() => openEditor({ new: true })}
            >
              <Plus size={18} />
              Add application
            </button>
          </div>
          {help && (
            <section className="guide">
              <div>
                <strong>A simple rhythm for your search</strong>
                <p>
                  Save a role, add the details, and update its status as you
                  progress. Set a follow-up date to keep it on your radar. Click
                  any application to edit it.
                </p>
              </div>
              <button
                className="icon-button"
                aria-label="Close guide"
                onClick={() => setHelp(false)}
              >
                <X size={18} />
              </button>
            </section>
          )}
          {error && (
            <div className="error" role="alert">
              {error}
              <button className="text-button" onClick={load}>
                Try again
              </button>
            </div>
          )}
          {view === 'Overview' && (
            <>
              <section className="stats" aria-label="Application statistics">
                {[
                  [
                    BriefcaseBusiness,
                    'Total applications',
                    applications.length,
                    'Every application is a step forward.',
                    'neutral',
                  ],
                  [
                    ArrowUpRight,
                    'In progress',
                    active.filter((a) => a.status !== 'Offer').length,
                    'Opportunities you’re moving forward.',
                    'blue',
                  ],
                  [
                    CalendarDays,
                    'Interviews',
                    applications.filter((a) => a.status === 'Interview').length,
                    'A chance to tell your story.',
                    'purple',
                  ],
                  [
                    Target,
                    'Offers received',
                    applications.filter((a) => a.status === 'Offer').length,
                    'Your hard work, opening doors.',
                    'green',
                  ],
                ].map(([Icon, label, value, caption, color]) => (
                  <div className="stat-card" key={label}>
                    <div className="stat-top">
                      <span>{label}</span>
                      <span className={`stat-icon ${color}`}>
                        <Icon size={18} />
                      </span>
                    </div>
                    <strong className="stat-number">
                      {loading ? '—' : value.toString().padStart(2, '0')}
                    </strong>
                    <p>{caption}</p>
                  </div>
                ))}
              </section>
              <section className="momentum">
                <div className="momentum-art">
                  <Sprout size={38} />
                </div>
                <div>
                  <span className="eyebrow">KEEP YOUR MOMENTUM</span>
                  <h2>Great things take a little follow-through.</h2>
                  <p>
                    {followUps.length
                      ? `You have ${followUps.length} upcoming or overdue follow-up${followUps.length === 1 ? '' : 's'}. A small nudge goes a long way.`
                      : 'Set a follow-up date on an application to plan your next move.'}
                  </p>
                </div>
                <button
                  className="momentum-button"
                  onClick={() => {
                    setView('Follow-ups');
                    setFilter('All');
                    setSort('followup');
                  }}
                >
                  View follow-ups
                  <ArrowRight size={17} />
                </button>
              </section>
            </>
          )}
          <div className="content-grid">
            <section className="pipeline">
              <div className="section-heading">
                <div>
                  <h2>
                    {view === 'Follow-ups'
                      ? 'Your follow-ups'
                      : 'Application pipeline'}{' '}
                    <span className="count-pill">
                      {view === 'Follow-ups'
                        ? followUps.length
                        : applications.length}
                    </span>
                  </h2>
                  <p>
                    {view === 'Follow-ups'
                      ? 'Stay connected, one conversation at a time.'
                      : 'A little clarity for every stage of your search.'}
                  </p>
                </div>
                <span className="table-label">ALL OPPORTUNITIES</span>
              </div>
              <div className="filters">
                <div className="tabs" aria-label="Filter by status">
                  {['All', ...statuses].map((s) => (
                    <button
                      key={s}
                      aria-pressed={filter === s}
                      className={filter === s ? 'selected' : ''}
                      onClick={() => setFilter(s)}
                    >
                      {s}
                      {s === 'All' && <span>{applications.length}</span>}
                    </button>
                  ))}
                </div>
                <div className="search-sort">
                  <label className="search">
                    <Search size={17} />
                    <input
                      aria-label="Search applications"
                      placeholder="Search company, role, or location…"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                    {query && (
                      <button
                        className="icon-button"
                        aria-label="Clear search"
                        onClick={() => setQuery('')}
                      >
                        <X size={14} />
                      </button>
                    )}
                  </label>
                  <label className="sort">
                    <ListFilter size={16} />
                    <select
                      aria-label="Sort applications"
                      value={sort}
                      onChange={(e) => setSort(e.target.value)}
                    >
                      <option value="updated">Recently updated</option>
                      <option value="company">Company A–Z</option>
                      <option value="followup">Follow-up date</option>
                    </select>
                    <ChevronDown size={14} />
                  </label>
                </div>
              </div>
              {loading ? (
                <div className="empty-state" role="status">
                  <LoaderCircle className="spin" />
                  Loading your opportunities…
                </div>
              ) : !filtered.length ? (
                <div className="empty-state">
                  <span className="empty-icon">
                    <BriefcaseBusiness size={28} />
                  </span>
                  <h3>
                    {query || filter !== 'All'
                      ? 'No matching applications'
                      : view === 'Follow-ups'
                        ? 'You’re all caught up'
                        : 'Your next chapter is unwritten'}
                  </h3>
                  <p>
                    {query || filter !== 'All'
                      ? 'Try another search or status filter.'
                      : view === 'Follow-ups'
                        ? 'Add a follow-up date to an application to see it here.'
                        : 'Add your first opportunity and give it a place to grow.'}
                  </p>
                  {!applications.length && (
                    <button
                      className="primary-button"
                      onClick={() => openEditor({ new: true })}
                    >
                      <Plus size={16} />
                      Add your first application
                    </button>
                  )}
                </div>
              ) : (
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>COMPANY & ROLE</th>
                        <th>STATUS</th>
                        <th>APPLIED</th>
                        <th>FOLLOW-UP</th>
                        <th>
                          <span className="sr-only">Details</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((a) => (
                        <tr key={a._id}>
                          <td>
                            <button
                              className="company-cell"
                              onClick={() => openEditor(a)}
                            >
                              <CompanyMark company={a.company} />
                              <span>
                                <strong>{a.company}</strong>
                                <small>{a.role}</small>
                                <span className="location">
                                  {a.location || 'Location not specified'}
                                </span>
                              </span>
                            </button>
                          </td>
                          <td>
                            <Badge status={a.status} />
                          </td>
                          <td className="date-cell">
                            {dateLabel(a.appliedDate)}
                          </td>
                          <td className="date-cell">
                            <span
                              className={
                                a.followUpDate &&
                                a.followUpDate < today() &&
                                !['Offer', 'Closed'].includes(a.status)
                                  ? 'overdue'
                                  : ''
                              }
                            >
                              {dateLabel(a.followUpDate)}
                            </span>
                          </td>
                          <td>
                            <button
                              className="row-arrow"
                              aria-label={`Edit ${a.company} application`}
                              onClick={() => openEditor(a)}
                            >
                              <ArrowUpRight size={18} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <div className="table-footer">
                <span>
                  {filtered.length}{' '}
                  {filtered.length === 1 ? 'opportunity' : 'opportunities'} in
                  view
                </span>
                <span>One step closer.</span>
              </div>
            </section>
            {view === 'Overview' && (
              <aside className="right-panel">
                <section className="followup-card">
                  <div className="right-heading">
                    <span className="small-icon">
                      <Clock3 size={18} />
                    </span>
                    <h2>On your radar</h2>
                  </div>
                  <p className="muted">Your next little moves.</p>
                  {followUps.length ? (
                    followUps.slice(0, 3).map((a) => (
                      <button
                        className="followup-item"
                        key={a._id}
                        onClick={() => openEditor(a)}
                      >
                        <span className="timeline-dot" />
                        <span>
                          <strong>{a.company}</strong>
                          <small>Follow up on your application</small>
                          <span
                            className={`due-label ${a.followUpDate < today() ? 'late' : ''}`}
                          >
                            {a.followUpDate < today()
                              ? 'Overdue · '
                              : a.followUpDate === today()
                                ? 'Today · '
                                : ''}
                            {dateLabel(a.followUpDate)}
                          </span>
                        </span>
                        <ArrowUpRight size={15} />
                      </button>
                    ))
                  ) : (
                    <p className="radar-empty">
                      No follow-ups yet. Add a date to keep an opportunity on
                      your radar.
                    </p>
                  )}
                  <button
                    className="radar-link"
                    onClick={() => {
                      setView('Follow-ups');
                      setFilter('All');
                      setSort('followup');
                    }}
                  >
                    See all follow-ups
                    <ArrowRight size={15} />
                  </button>
                </section>
                <section className="note-card">
                  <span className="eyebrow">A FRIENDLY REMINDER</span>
                  <span className="quote-mark">“</span>
                  <p>
                    You don’t need to have it all figured out to take the next
                    step.
                  </p>
                  <div className="note-footer">
                    <span>Keep going. You’ve got this.</span>
                    <Sprout size={23} />
                  </div>
                </section>
                <div className="private-note">
                  <span className="tiny-dot" />
                  Made for your next chapter.
                </div>
              </aside>
            )}
          </div>
          <footer className="page-footer">
            <span>Built for the journey, not just the destination.</span>
            <span>
              LAUNCHPAD <span className="footer-spark">✳</span>
            </span>
          </footer>
        </main>
      </div>
      {notice && (
        <div className="toast" role="status">
          <Check size={18} />
          {notice}
        </div>
      )}
      {editor && (
        <Editor
          application={editor.new ? null : editor}
          onClose={closeEditor}
          onSave={save}
          onDelete={remove}
        />
      )}
    </div>
  );
}


import React, { useEffect, useMemo, useState } from 'react';

const API_URL = 'http://localhost:5000/api/tickets';

const emptyForm = {
  title: '',
  category: 'Technical',
  priority: 'Medium',
  description: ''
};

function formatTicket(ticket) {
  return {
    ...ticket,
    category: ticket.category.charAt(0) + ticket.category.slice(1).toLowerCase(),
    priority: ticket.priority.charAt(0) + ticket.priority.slice(1).toLowerCase(),
    status: ticket.status.replace('_', ' ').toLowerCase()
      .replace(/\b\w/g, char => char.toUpperCase()),
    requester: 'Support User',
    date: ticket.date || '—'
  };
}

function toApiTicket(ticket) {
  return {
    title: ticket.title,
    description: ticket.description,
    priority: ticket.priority.toUpperCase(),
    status: ticket.status.toUpperCase().replaceAll(' ', '_'),
    category: ticket.category.toUpperCase()
  };
}

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || data.error || 'API request failed');
  }

  return data;
}

export default function App() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [priority, setPriority] = useState('All');

  const [show, setShow] = useState(false);
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(emptyForm);

  async function loadTickets() {
    try {
      setLoading(true);
      setError('');

      const data = await apiRequest(API_URL);
      const list = (data.tickets || []).map(formatTicket);

      setTickets(list);

      setSelected(current =>
        current ? list.find(t => t.id === current.id) || null : null
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTickets();
  }, []);

  const filtered = useMemo(() => {
    return tickets.filter(t =>
      `${t.id} ${t.title}`.toLowerCase().includes(search.toLowerCase()) &&
      (status === 'All' || t.status === status) &&
      (priority === 'All' || t.priority === priority)
    );
  }, [tickets, search, status, priority]);

  const counts = {
    all: tickets.length,
    open: tickets.filter(t => t.status === 'Open').length,
    progress: tickets.filter(t => t.status === 'In Progress').length,
    resolved: tickets.filter(t => t.status === 'Resolved').length
  };

  async function create(e) {
    e.preventDefault();

    try {
      setBusy(true);
      setError('');

      await apiRequest(API_URL, {
        method: 'POST',
        body: JSON.stringify(toApiTicket({
          ...form,
          status: 'Open'
        }))
      });

      setForm(emptyForm);
      setShow(false);
      await loadTickets();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function update(e) {
    e.preventDefault();

    try {
      setBusy(true);
      setError('');

      const updated = {
        ...selected,
        ...form
      };

      await apiRequest(`${API_URL}/${selected.id}`, {
        method: 'PUT',
        body: JSON.stringify(toApiTicket(updated))
      });

      setEditing(false);
      await loadTickets();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function change(id, value, field = 'status') {
    const ticket = tickets.find(t => t.id === id);
    if (!ticket) return;

    try {
      setBusy(true);
      setError('');

      const updated = {
        ...ticket,
        [field]: value
      };

      await apiRequest(`${API_URL}/${id}`, {
        method: 'PUT',
        body: JSON.stringify(toApiTicket(updated))
      });

      await loadTickets();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(id) {
    if (!window.confirm('Delete this ticket?')) return;

    try {
      setBusy(true);
      setError('');

      await apiRequest(`${API_URL}/${id}`, {
        method: 'DELETE'
      });

      setSelected(null);
      setEditing(false);
      await loadTickets();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function startEdit(ticket) {
    setForm({
      title: ticket.title,
      category: ticket.category,
      priority: ticket.priority,
      description: ticket.description || ''
    });

    setEditing(true);
  }

  return (
    <div className="layout">
      <aside>
        <div className="brand"><b>T</b> TicketFlow</div>
        <p className="nav-label">WORKSPACE</p>
        <div className="nav active">▦ &nbsp; Tickets</div>
        <div className="nav">◷ &nbsp; Activity</div>

        <div className="profile">
          <span>HP</span>
          <div>
            Helpdesk Team
            <small>Support workspace</small>
          </div>
        </div>
      </aside>

      <main>
        <header>
          <div>
            <small>SUPPORT WORKSPACE</small>
            <h1>Ticket overview</h1>
          </div>

          <button className="primary" onClick={() => {
            setForm(emptyForm);
            setError('');
            setShow(true);
          }}>
            ＋ Create ticket
          </button>
        </header>

        {error && (
          <div className="error-message">
            {error}
            <button onClick={() => setError('')}>×</button>
          </div>
        )}

        <section className="stats">
          {[
            ['Total tickets', counts.all],
            ['Open', counts.open],
            ['In progress', counts.progress],
            ['Resolved', counts.resolved]
          ].map(([label, value]) => (
            <article key={label}>
              <small>{label}</small>
              <strong>{value}</strong>
            </article>
          ))}
        </section>

        <section className="panel">
          <div className="panel-title">
            <div>
              <h2>All tickets</h2>
              <p>Track and manage support requests</p>
            </div>
            <span>{filtered.length} tickets</span>
          </div>

          <div className="filters">
            <input
              placeholder="Search by title or ID..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

            <select value={status} onChange={e => setStatus(e.target.value)}>
              <option>All</option>
              <option>Open</option>
              <option>In Progress</option>
              <option>Resolved</option>
            </select>

            <select value={priority} onChange={e => setPriority(e.target.value)}>
              <option>All</option>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </div>

          {loading ? (
            <p className="empty">Loading tickets...</p>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Ticket</th>
                    <th>Requester</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filtered.map(t => (
                    <tr key={t.id}>
                      <td>
                        <button
                          className="ticket-link"
                          onClick={() => {
                            setSelected(t);
                            setEditing(false);
                          }}
                        >
                          {t.title}
                        </button>
                        <small>{t.id}</small>
                      </td>

                      <td>{t.requester}</td>
                      <td>{t.category}</td>

                      <td>
                        <select
                          value={t.priority}
                          disabled={busy}
                          onChange={e => change(t.id, e.target.value, 'priority')}
                        >
                          <option>Low</option>
                          <option>Medium</option>
                          <option>High</option>
                        </select>
                      </td>

                      <td>
                        <select
                          value={t.status}
                          disabled={busy}
                          onChange={e => change(t.id, e.target.value)}
                        >
                          <option>Open</option>
                          <option>In Progress</option>
                          <option>Resolved</option>
                        </select>
                      </td>

                      <td>
                        <button
                          className="delete"
                          disabled={busy}
                          onClick={() => remove(t.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}

                  {!filtered.length && (
                    <tr>
                      <td colSpan="6" className="empty">
                        No tickets found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer>
          TicketFlow · Connected to Express REST API
          <button onClick={loadTickets}>Refresh</button>
        </footer>
      </main>

      {show && (
        <div className="overlay">
          <form onSubmit={create}>
            <div className="form-head">
              <div>
                <small>NEW REQUEST</small>
                <h2>Create a ticket</h2>
              </div>
              <button
                type="button"
                className="close"
                onClick={() => setShow(false)}
              >
                ×
              </button>
            </div>

            <TicketFields form={form} setForm={setForm} />

            <div className="actions">
              <button
                type="button"
                className="cancel"
                onClick={() => setShow(false)}
              >
                Cancel
              </button>
              <button className="primary" disabled={busy}>
                {busy ? 'Creating...' : 'Create ticket'}
              </button>
            </div>
          </form>
        </div>
      )}

      {selected && (
        <div className="overlay">
          <section className="details">
            <div className="form-head">
              <div>
                <small>TICKET DETAILS · {selected.id}</small>
                <h2>{selected.title}</h2>
              </div>

              <button
                className="close"
                onClick={() => {
                  setSelected(null);
                  setEditing(false);
                }}
              >
                ×
              </button>
            </div>

            {editing ? (
              <form onSubmit={update}>
                <TicketFields form={form} setForm={setForm} />

                <div className="actions">
                  <button
                    type="button"
                    className="cancel"
                    onClick={() => setEditing(false)}
                  >
                    Cancel
                  </button>
                  <button className="primary" disabled={busy}>
                    {busy ? 'Saving...' : 'Save changes'}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <p><b>Category:</b> {selected.category}</p>
                <p><b>Priority:</b> {selected.priority}</p>
                <p><b>Status:</b> {selected.status}</p>
                <p><b>Description:</b> {selected.description || 'No description provided.'}</p>

                <div className="actions">
                  <button
                    className="cancel"
                    onClick={() => startEdit(selected)}
                  >
                    Edit ticket
                  </button>
                  <button
                    className="primary"
                    onClick={() => setSelected(null)}
                  >
                    Close
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

function TicketFields({ form, setForm }) {
  return (
    <>
      <label>
        Ticket title
        <input
          required
          value={form.title}
          onChange={e => setForm({ ...form, title: e.target.value })}
          placeholder="Describe the issue"
        />
      </label>

      <label>
        Category
        <select
          value={form.category}
          onChange={e => setForm({ ...form, category: e.target.value })}
        >
          <option>Technical</option>
          <option>Billing</option>
          <option>General</option>
        </select>
      </label>

      <label>
        Priority
        <select
          value={form.priority}
          onChange={e => setForm({ ...form, priority: e.target.value })}
        >
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>
      </label>

      <label>
        Description
        <textarea
          rows="3"
          value={form.description}
          onChange={e => setForm({ ...form, description: e.target.value })}
          placeholder="Describe the issue in detail"
        />
      </label>
    </>
  );
}

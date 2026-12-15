
import React, { useEffect, useMemo, useState } from 'react';

const initial = [
  { id:'TK-1001', title:'Unable to reset password', requester:'Aarav Kumar', category:'Account', priority:'High', status:'Open', date:'2026-12-12', description:'Unable to reset the account password.' },
  { id:'TK-1002', title:'Payment receipt not received', requester:'Maya S', category:'Billing', priority:'Medium', status:'In Progress', date:'2026-12-11', description:'Payment completed but receipt has not arrived.' },
  { id:'TK-1003', title:'Dashboard is loading slowly', requester:'Rohan P', category:'Technical', priority:'Low', status:'Resolved', date:'2026-12-10', description:'Dashboard takes too long to load.' }
];

const getSaved = () => {
  try {
    const saved = localStorage.getItem('ticket-tool-data');
    return saved ? JSON.parse(saved) : initial;
  } catch {
    return initial;
  }
};

const emptyForm = {
  title:'', requester:'', category:'Technical',
  priority:'Medium', description:''
};

export default function App() {
  const [tickets, setTickets] = useState(getSaved);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [priority, setPriority] = useState('All');
  const [show, setShow] = useState(false);
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    localStorage.setItem('ticket-tool-data', JSON.stringify(tickets));
  }, [tickets]);

  const filtered = useMemo(() => tickets.filter(t =>
    `${t.id} ${t.title} ${t.requester}`.toLowerCase().includes(search.toLowerCase()) &&
    (status === 'All' || t.status === status) &&
    (priority === 'All' || t.priority === priority)
  ), [tickets, search, status, priority]);

  const counts = {
    all: tickets.length,
    open: tickets.filter(t => t.status === 'Open').length,
    progress: tickets.filter(t => t.status === 'In Progress').length,
    resolved: tickets.filter(t => t.status === 'Resolved').length
  };

  function create(e) {
    e.preventDefault();
    const ticket = {
      ...form,
      id:'TK-' + Date.now().toString().slice(-6),
      status:'Open',
      date:new Date().toISOString().slice(0,10)
    };
    setTickets(ts => [ticket, ...ts]);
    setForm(emptyForm);
    setShow(false);
  }

  function update(e) {
    e.preventDefault();
    setTickets(ts => ts.map(t =>
      t.id === selected.id ? {...t, ...form} : t
    ));
    setSelected({...selected, ...form});
    setEditing(false);
  }

  function change(id, value) {
    setTickets(ts => ts.map(t =>
      t.id === id ? {...t, status:value} : t
    ));
    if (selected?.id === id) {
      setSelected({...selected, status:value});
    }
  }

  function remove(id) {
    if (confirm('Delete this ticket?')) {
      setTickets(ts => ts.filter(t => t.id !== id));
      setSelected(null);
    }
  }

  function startEdit(ticket) {
    setForm({
      title:ticket.title,
      requester:ticket.requester,
      category:ticket.category,
      priority:ticket.priority,
      description:ticket.description || ''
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
          <div>Helpdesk Team<small>Support workspace</small></div>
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
            setShow(true);
          }}>＋ Create ticket</button>
        </header>

        <section className="stats">
          {[['Total tickets',counts.all],['Open',counts.open],
            ['In progress',counts.progress],['Resolved',counts.resolved]
          ].map(([label,value]) => (
            <article key={label}>
              <small>{label}</small>
              <strong>{value}</strong>
            </article>
          ))}
        </section>

        <section className="panel">
          <div className="panel-title">
            <div><h2>All tickets</h2><p>Track and manage support requests</p></div>
            <span>{filtered.length} tickets</span>
          </div>

          <div className="filters">
            <input placeholder="Search by title, requester or ID..."
              value={search} onChange={e => setSearch(e.target.value)} />
            <select value={status} onChange={e => setStatus(e.target.value)}>
              <option>All</option><option>Open</option>
              <option>In Progress</option><option>Resolved</option>
            </select>
            <select value={priority} onChange={e => setPriority(e.target.value)}>
              <option>All</option><option>High</option>
              <option>Medium</option><option>Low</option>
            </select>
          </div>

          <div className="table-scroll">
            <table>
              <thead><tr>
                <th>Ticket</th><th>Requester</th><th>Category</th>
                <th>Priority</th><th>Status</th><th>Date</th><th>Action</th>
              </tr></thead>
              <tbody>
                {filtered.map(t => (
                  <tr key={t.id}>
                    <td>
                      <button className="ticket-link" onClick={() => setSelected(t)}>
                        {t.title}
                      </button>
                      <small>{t.id}</small>
                    </td>
                    <td>{t.requester}</td>
                    <td>{t.category}</td>
                    <td><em className={t.priority.toLowerCase()}>{t.priority}</em></td>
                    <td>
                      <select value={t.status}
                        onChange={e => change(t.id,e.target.value)}>
                        <option>Open</option><option>In Progress</option>
                        <option>Resolved</option>
                      </select>
                    </td>
                    <td>{t.date}</td>
                    <td><button className="delete" onClick={() => remove(t.id)}>Delete</button></td>
                  </tr>
                ))}
                {!filtered.length && <tr><td colSpan="7" className="empty">No tickets found</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
        <footer>TicketFlow · Frontend demo · Data saved in this browser</footer>
      </main>

      {show && (
        <div className="overlay">
          <form onSubmit={create}>
            <div className="form-head">
              <div><small>NEW REQUEST</small><h2>Create a ticket</h2></div>
              <button type="button" className="close" onClick={() => setShow(false)}>×</button>
            </div>
            <TicketFields form={form} setForm={setForm} />
            <div className="actions">
              <button type="button" className="cancel" onClick={() => setShow(false)}>Cancel</button>
              <button className="primary">Create ticket</button>
            </div>
          </form>
        </div>
      )}

      {selected && (
        <div className="overlay">
          <section className="details">
            <div className="form-head">
              <div><small>TICKET DETAILS · {selected.id}</small><h2>{selected.title}</h2></div>
              <button className="close" onClick={() => {setSelected(null);setEditing(false);}}>×</button>
            </div>

            {editing ? (
              <form onSubmit={update}>
                <TicketFields form={form} setForm={setForm} />
                <div className="actions">
                  <button type="button" className="cancel" onClick={() => setEditing(false)}>Cancel</button>
                  <button className="primary">Save changes</button>
                </div>
              </form>
            ) : (
              <>
                <p><b>Requester:</b> {selected.requester}</p>
                <p><b>Category:</b> {selected.category}</p>
                <p><b>Priority:</b> {selected.priority}</p>
                <p><b>Status:</b> {selected.status}</p>
                <p><b>Date:</b> {selected.date}</p>
                <p><b>Description:</b> {selected.description || 'No description provided.'}</p>
                <div className="actions">
                  <button className="cancel" onClick={() => startEdit(selected)}>Edit ticket</button>
                  <button className="primary" onClick={() => setSelected(null)}>Close</button>
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

function TicketFields({form,setForm}) {
  return (
    <>
      <label>Ticket title
        <input required value={form.title}
          onChange={e => setForm({...form,title:e.target.value})}
          placeholder="Describe the issue" />
      </label>
      <label>Requester name
        <input required value={form.requester}
          onChange={e => setForm({...form,requester:e.target.value})}
          placeholder="Requester name" />
      </label>
      <div className="two">
        <label>Category
          <select value={form.category}
            onChange={e => setForm({...form,category:e.target.value})}>
            <option>Technical</option><option>Account</option>
            <option>Billing</option><option>General</option>
          </select>
        </label>
        <label>Priority
          <select value={form.priority}
            onChange={e => setForm({...form,priority:e.target.value})}>
            <option>Low</option><option>Medium</option><option>High</option>
          </select>
        </label>
      </div>
      <label>Description
        <textarea rows="3" value={form.description}
          onChange={e => setForm({...form,description:e.target.value})}
          placeholder="Describe the issue in detail" />
      </label>
    </>
  );
}

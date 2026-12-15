import React, { useEffect, useMemo, useState } from 'react';

const initial = [
 {id:'TK-1001',title:'Unable to reset password',requester:'Aarav Kumar',category:'Account',priority:'High',status:'Open',date:'2026-12-12'},
 {id:'TK-1002',title:'Payment receipt not received',requester:'Maya S',category:'Billing',priority:'Medium',status:'In Progress',date:'2026-12-11'},
 {id:'TK-1003',title:'Dashboard is loading slowly',requester:'Rohan P',category:'Technical',priority:'Low',status:'Resolved',date:'2026-12-10'}
];
const getSaved=()=>{try{return JSON.parse(localStorage.getItem('ticket-tool-data'))||initial}catch{return initial}};

export default function App(){
 const [tickets,setTickets]=useState(getSaved);
 const [search,setSearch]=useState('');
 const [status,setStatus]=useState('All');
 const [priority,setPriority]=useState('All');
 const [show,setShow]=useState(false);
 const [form,setForm]=useState({title:'',requester:'',category:'Technical',priority:'Medium',description:''});
 useEffect(()=>localStorage.setItem('ticket-tool-data',JSON.stringify(tickets)),[tickets]);
 const filtered=useMemo(()=>tickets.filter(t=>
  `${t.id} ${t.title} ${t.requester}`.toLowerCase().includes(search.toLowerCase()) &&
  (status==='All'||t.status===status) && (priority==='All'||t.priority===priority)
 ),[tickets,search,status,priority]);
 const counts={all:tickets.length,open:tickets.filter(t=>t.status==='Open').length,progress:tickets.filter(t=>t.status==='In Progress').length,resolved:tickets.filter(t=>t.status==='Resolved').length};
 function create(e){e.preventDefault();setTickets([{...form,id:'TK-'+Date.now().toString().slice(-6),status:'Open',date:new Date().toISOString().slice(0,10)},...tickets]);setForm({title:'',requester:'',category:'Technical',priority:'Medium',description:''});setShow(false)}
 function change(id,value){setTickets(ts=>ts.map(t=>t.id===id?{...t,status:value}:t))}
 function remove(id){if(confirm('Delete this ticket?'))setTickets(ts=>ts.filter(t=>t.id!==id))}
 return <div className="layout"><aside><div className="brand"><b>T</b> TicketFlow</div><p className="nav-label">WORKSPACE</p><div className="nav active">▦ &nbsp; Tickets</div><div className="nav">◷ &nbsp; Activity</div><div className="profile"><span>HP</span><div>Helpdesk Team<small>Support workspace</small></div></div></aside>
 <main><header><div><small>SUPPORT WORKSPACE</small><h1>Ticket overview</h1></div><button className="primary" onClick={()=>setShow(true)}>＋ Create ticket</button></header>
 <section className="stats">{[['Total tickets',counts.all],['Open',counts.open],['In progress',counts.progress],['Resolved',counts.resolved]].map(([l,v])=><article key={l}><small>{l}</small><strong>{v}</strong></article>)}</section>
 <section className="panel"><div className="panel-title"><div><h2>All tickets</h2><p>Track and manage support requests</p></div><span>{filtered.length} tickets</span></div>
 <div className="filters"><input placeholder="Search by title, requester or ID..." value={search} onChange={e=>setSearch(e.target.value)}/><select value={status} onChange={e=>setStatus(e.target.value)}><option>All</option><option>Open</option><option>In Progress</option><option>Resolved</option></select><select value={priority} onChange={e=>setPriority(e.target.value)}><option>All</option><option>High</option><option>Medium</option><option>Low</option></select></div>
 <div className="table-scroll"><table><thead><tr><th>Ticket</th><th>Requester</th><th>Category</th><th>Priority</th><th>Status</th><th>Date</th><th>Action</th></tr></thead><tbody>{filtered.map(t=><tr key={t.id}><td><b>{t.title}</b><small>{t.id}</small></td><td>{t.requester}</td><td>{t.category}</td><td><em className={t.priority.toLowerCase()}>{t.priority}</em></td><td><select value={t.status} onChange={e=>change(t.id,e.target.value)}><option>Open</option><option>In Progress</option><option>Resolved</option></select></td><td>{t.date}</td><td><button className="delete" onClick={()=>remove(t.id)}>Delete</button></td></tr>)}{!filtered.length&&<tr><td colSpan="7" className="empty">No tickets found</td></tr>}</tbody></table></div></section><footer>TicketFlow · Frontend demo · Data saved in this browser</footer></main>
 {show&&<div className="overlay"><form onSubmit={create}><div className="form-head"><div><small>NEW REQUEST</small><h2>Create a ticket</h2></div><button type="button" className="close" onClick={()=>setShow(false)}>×</button></div>
 <label>Ticket title<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Describe the issue"/></label><label>Requester name<input required value={form.requester} onChange={e=>setForm({...form,requester:e.target.value})} placeholder="Requester name"/></label>
 <div className="two"><label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}><option>Technical</option><option>Account</option><option>Billing</option><option>General</option></select></label><label>Priority<select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}><option>Low</option><option>Medium</option><option>High</option></select></label></div>
 <label>Description<textarea rows="3" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Optional details"/></label><div className="actions"><button type="button" className="cancel" onClick={()=>setShow(false)}>Cancel</button><button className="primary">Create ticket</button></div></form></div>}</div>
}

import React, { useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'iy-sebatana-tasks-v1';
const todayKey = () => {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
};
const initialTasks = [
  { id: 'a1', title: 'Plan the day and set priorities', date: todayKey(), start: '08:00', end: '08:30', category: 'Personal', priority: 'High', done: true, notes: '' },
  { id: 'a2', title: 'Review important projects', date: todayKey(), start: '09:00', end: '10:00', category: 'Work', priority: 'High', done: false, notes: '' },
  { id: 'a3', title: 'Focused work session', date: todayKey(), start: '10:30', end: '12:00', category: 'Work', priority: 'Medium', done: false, notes: '' },
  { id: 'a4', title: 'Lunch and recharge', date: todayKey(), start: '13:00', end: '14:00', category: 'Personal', priority: 'Low', done: false, notes: '' },
  { id: 'a5', title: 'Learn something new', date: todayKey(), start: '16:00', end: '17:00', category: 'Learning', priority: 'Medium', done: false, notes: '' },
];
const categories = ['Work','Personal','Health','Learning','Other'];
const priorities = ['Low','Medium','High','Urgent'];
const timeLabel = (time) => {
  if (!time) return '';
  const [h,m] = time.split(':').map(Number);
  return `${String(h%12 || 12).padStart(2,'0')}:${String(m).padStart(2,'0')} ${h>=12?'PM':'AM'}`;
};
const prettyDate = (date) => new Date(date+'T12:00:00').toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
const dateOffset = (offset) => { const d = new Date(); d.setDate(d.getDate()+offset); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'); };

function App() {
  const [tasks,setTasks] = useState(() => {
    try { const saved = localStorage.getItem(STORAGE_KEY); return saved ? JSON.parse(saved) : initialTasks; }
    catch { return initialTasks; }
  });
  const [selectedDate,setSelectedDate] = useState(todayKey());
  const [view,setView] = useState('Overview');
  const [query,setQuery] = useState('');
  const [filter,setFilter] = useState('All');
  const [modal,setModal] = useState(false);
  const [editing,setEditing] = useState(null);
  const [mobileNav,setMobileNav] = useState(false);
  const [form,setForm] = useState({title:'',date:todayKey(),start:'09:00',end:'10:00',category:'Work',priority:'Medium',notes:''});

  useEffect(() => { localStorage.setItem(STORAGE_KEY,JSON.stringify(tasks)); },[tasks]);

  const todays = useMemo(() => tasks.filter(t=>t.date===selectedDate),[tasks,selectedDate]);
  const completed = todays.filter(t=>t.done).length;
  const progress = todays.length ? Math.round(completed/todays.length*100) : 0;
  const filtered = todays.filter(t => (filter==='All'||t.priority===filter) && t.title.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>a.start.localeCompare(b.start));
  const allDone = tasks.filter(t=>t.done).length;
  const upcoming = tasks.filter(t=>!t.done && t.date>=todayKey()).sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start)).slice(0,4);

  const openNew = () => {
    setEditing(null);
    setForm({title:'',date:selectedDate,start:'09:00',end:'10:00',category:'Work',priority:'Medium',notes:''});
    setModal(true);
  };
  const openEdit = (task) => {
    setEditing(task.id);
    setForm({title:task.title,date:task.date,start:task.start,end:task.end,category:task.category,priority:task.priority,notes:task.notes||''});
    setModal(true);
  };
  const saveTask = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (form.end <= form.start) { alert('End time must be later than start time.'); return; }
    if (editing) setTasks(prev=>prev.map(t=>t.id===editing?{...t,...form}:t));
    else setTasks(prev=>[...prev,{...form,id:crypto.randomUUID(),done:false}]);
    setSelectedDate(form.date);
    setModal(false);
  };
  const toggleTask = (id) => setTasks(prev=>prev.map(t=>t.id===id?{...t,done:!t.done}:t));
  const deleteTask = (id) => { if(window.confirm('Delete this task?')) setTasks(prev=>prev.filter(t=>t.id!==id)); };
  const navItems = [{name:'Overview',icon:'◫'},{name:'My Schedule',icon:'▦'},{name:'All Tasks',icon:'☷'}];

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav?'show':''}`}>
      <div className="brand"><div className="brand-mark">IS</div><div><strong>iy sebatana</strong><span>PERSONAL COMMAND</span></div></div>
      <div className="side-label">WORKSPACE</div>
      <nav>{navItems.map(n=><button key={n.name} className={view===n.name?'nav-item active':'nav-item'} onClick={()=>{setView(n.name);setMobileNav(false);}}><span className="nav-icon">{n.icon}</span>{n.name}{n.name==='All Tasks'&&<span className="nav-count">{tasks.length}</span>}</button>)}</nav>
      <div className="side-label second">QUICK DATES</div>
      <div className="date-shortcuts">
        {[{label:'Today',offset:0},{label:'Tomorrow',offset:1},{label:'In 2 days',offset:2}].map(d=><button key={d.label} className={selectedDate===dateOffset(d.offset)?'date-link chosen':'date-link'} onClick={()=>{setSelectedDate(dateOffset(d.offset));setView('My Schedule');}}><span className="date-dot"/>{d.label}<span className="date-arrow">›</span></button>)}
      </div>
      <div className="sidebar-bottom"><div className="focus-card"><div className="focus-icon">✦</div><strong>Stay in your zone.</strong><p>Small steps every day add up to big results.</p><div className="focus-line"><i/></div></div><div className="local-status"><span className="status-light"/> Your data stays on this device</div></div>
    </aside>

    <main className="main-area">
      <header className="topbar"><button className="mobile-menu" onClick={()=>setMobileNav(!mobileNav)}>☰</button><div className="breadcrumb">Workspace <span>/</span> <b>{view}</b></div><div className="top-actions"><div className="local-pill"><span/> LOCAL MODE</div><div className="avatar">IS</div></div></header>
      <div className="content">
        <section className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-line"/> YOUR DAY, YOUR DIRECTION</div><h1>{view==='Overview'?'Good to see you.':view==='My Schedule'?'Your schedule.':'All your tasks.'}</h1><p className="subheading">{prettyDate(selectedDate)} <span className="sub-dot">•</span> Make today count, one task at a time.</p></div><button className="primary-btn" onClick={openNew}><span>＋</span> Add a task</button></section>

        {view==='Overview' && <>
          <section className="stats-grid">
            <div className="stat-card"><div className="stat-top"><span>Tasks today</span><span className="stat-icon cyan">▤</span></div><div className="stat-number">{todays.length.toString().padStart(2,'0')}</div><div className="stat-foot">Scheduled for this day</div></div>
            <div className="stat-card"><div className="stat-top"><span>Completed</span><span className="stat-icon green">✓</span></div><div className="stat-number">{completed.toString().padStart(2,'0')}</div><div className="stat-foot"><span className="green-text">{allDone} total</span> completed overall</div></div>
            <div className="stat-card"><div className="stat-top"><span>Still to do</span><span className="stat-icon purple">◷</span></div><div className="stat-number">{(todays.length-completed).toString().padStart(2,'0')}</div><div className="stat-foot">Keep the momentum going</div></div>
            <div className="stat-card progress-stat"><div className="stat-top"><span>Daily progress</span><span className="stat-icon pink">↗</span></div><div className="progress-row"><div className="stat-number">{progress}<small>%</small></div><div className="ring" style={{'--progress':progress*3.6+'deg'}}><span>{progress}%</span></div></div><div className="progress-track"><i style={{width:progress+'%'}}/></div><div className="stat-foot">You're making progress</div></div>
          </section>
          <section className="dashboard-grid">
            <div className="panel schedule-panel"><div className="panel-heading"><div><div className="panel-kicker">YOUR TIMELINE</div><h2>Today's schedule</h2></div><button className="text-btn" onClick={()=>setView('My Schedule')}>View schedule <span>↗</span></button></div><div className="timeline">
              {todays.length===0?<div className="empty-state"><div className="empty-icon">✦</div><strong>Your day is wide open</strong><p>Add a task to start planning your day.</p><button className="outline-btn" onClick={openNew}>＋ Create your first task</button></div>:todays.slice().sort((a,b)=>a.start.localeCompare(b.start)).map((t,i)=><div className={`timeline-item ${t.done?'is-done':''}`} key={t.id}><div className="time-col">{timeLabel(t.start)}<span>{timeLabel(t.end)}</span></div><div className={`timeline-marker ${t.priority.toLowerCase()}`}/><div className="task-strip"><button className={t.done?'check checked':'check'} onClick={()=>toggleTask(t.id)}>{t.done?'✓':''}</button><div className="task-info"><strong>{t.title}</strong><div className="task-meta"><span className="category-tag">{t.category}</span><span className={`priority ${t.priority.toLowerCase()}`}>{t.priority}</span></div></div><button className="more-btn" onClick={()=>openEdit(t)} aria-label="Edit task">···</button></div></div>)}
            </div></div>
            <div className="right-column"><div className="panel date-panel"><div className="panel-heading"><div><div className="panel-kicker">PICK YOUR DAY</div><h2>Quick calendar</h2></div><span className="calendar-symbol">▦</span></div><div className="mini-days">{Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-2+i);const key=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');return <button key={key} className={selectedDate===key?'mini-day selected':'mini-day'} onClick={()=>setSelectedDate(key)}><span>{d.toLocaleDateString(undefined,{weekday:'short'}).slice(0,2)}</span><b>{d.getDate()}</b><i/></button>;})}</div><div className="calendar-footer"><span><i/> Selected day</span><button onClick={()=>setSelectedDate(todayKey())}>Jump to today ↗</button></div></div>
              <div className="panel upcoming-panel"><div className="panel-heading"><div><div className="panel-kicker">COMING UP</div><h2>Next on your list</h2></div><span className="upcoming-count">{upcoming.length} tasks</span></div>{upcoming.length===0?<div className="small-empty">Nothing pending. Enjoy the breathing room.</div>:upcoming.map(t=><button className="upcoming-item" key={t.id} onClick={()=>{setSelectedDate(t.date);setView('My Schedule');}}><span className="upcoming-date">{t.date===todayKey()?'TODAY':new Date(t.date+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric'} )}</span><span className="upcoming-title">{t.title}</span><span className="upcoming-time">{timeLabel(t.start)}</span></button>)}</div>
            </div>
          </section>
        </>}

        {view==='My Schedule' && <section className="panel full-panel"><div className="panel-heading"><div><div className="panel-kicker">PLAN WITH PURPOSE</div><h2>{prettyDate(selectedDate)}</h2></div><div className="date-controls"><button onClick={()=>setSelectedDate(dateOffset(-1))}>←</button><button onClick={()=>setSelectedDate(todayKey())}>Today</button><button onClick={()=>setSelectedDate(dateOffset(1))}>→</button></div></div><div className="schedule-list">{todays.length===0?<div className="empty-state"><div className="empty-icon">✦</div><strong>No tasks planned yet</strong><p>Give this day a little structure.</p><button className="outline-btn" onClick={openNew}>＋ Add a task</button></div>:todays.slice().sort((a,b)=>a.start.localeCompare(b.start)).map(t=><TaskRow key={t.id} task={t} onToggle={toggleTask} onEdit={openEdit} onDelete={deleteTask}/>)}</div></section>}

        {view==='All Tasks' && <section className="panel full-panel"><div className="panel-heading"><div><div className="panel-kicker">YOUR PERSONAL WORKLOAD</div><h2>All tasks <span className="muted-count">{tasks.length}</span></h2></div><button className="primary-btn compact" onClick={openNew}>＋ Add a task</button></div><div className="toolbar"><div className="search-box"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search your tasks..."/></div><select value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option>{priorities.map(p=><option key={p}>{p}</option>)}</select></div><div className="schedule-list">{tasks.filter(t=>(filter==='All'||t.priority===filter)&&t.title.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start)).map(t=><TaskRow key={t.id} task={t} onToggle={toggleTask} onEdit={openEdit} onDelete={deleteTask}/>)}</div></section>}

        <footer className="footer"><span>© {new Date().getFullYear()} IY SEBATANA</span><span>BUILT FOR YOUR EVERY DAY <b>✦</b></span></footer>
      </div>
    </main>
    {modal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(false);}}><form className="task-modal" onSubmit={saveTask}><div className="modal-head"><div><div className="panel-kicker">{editing?'REFINE YOUR PLAN':'MAKE IT HAPPEN'}</div><h2>{editing?'Edit task':'Create a task'}</h2></div><button type="button" className="close-btn" onClick={()=>setModal(false)}>×</button></div><label className="field-label">Task name<input autoFocus required maxLength="100" placeholder="What needs to get done?" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label><div className="field-grid"><label className="field-label">Date<input type="date" required value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label><label className="field-label">Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{categories.map(c=><option key={c}>{c}</option>)}</select></label><label className="field-label">Start time<input type="time" required value={form.start} onChange={e=>setForm({...form,start:e.target.value})}/></label><label className="field-label">End time<input type="time" required value={form.end} onChange={e=>setForm({...form,end:e.target.value})}/></label></div><label className="field-label">Priority<select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}>{priorities.map(p=><option key={p}>{p}</option>)}</select></label><label className="field-label">Notes <span className="optional">(optional)</span><textarea rows="3" placeholder="Add a little detail..." value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/></label><div className="modal-actions"><button type="button" className="cancel-btn" onClick={()=>setModal(false)}>Cancel</button><button className="primary-btn" type="submit">{editing?'Save changes':'Create task'} <span>↗</span></button></div></form></div>}
  </div>;
}

function TaskRow({task,onToggle,onEdit,onDelete}) {
  return <div className={task.done?'all-task-row done-row':'all-task-row'}><button className={task.done?'check checked':'check'} onClick={()=>onToggle(task.id)}>{task.done?'✓':''}</button><div className="all-task-main"><strong>{task.title}</strong><div className="task-meta"><span className="date-meta">{prettyDate(task.date)}</span><span>{timeLabel(task.start)} – {timeLabel(task.end)}</span><span className="category-tag">{task.category}</span><span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span></div>{task.notes&&<p className="task-note">{task.notes}</p>}</div><div className="row-actions"><button onClick={()=>onEdit(task)}>Edit</button><button onClick={()=>onDelete(task.id)}>Delete</button></div></div>;
}
export default App;
import React, { useEffect, useMemo, useState } from 'react'
import { LayoutDashboard, Users, ClipboardCheck, ChartNoAxesCombined, Download, Search, Plus, Bell, GraduationCap, CalendarDays, CheckCircle2, XCircle, Clock3, Menu, RefreshCw, Pencil, Trash2, AlertTriangle, ChevronRight, Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'

const API = 'https://attendly-backend-2s02.onrender.com/api'
const today = () => new Date().toLocaleDateString('en-CA')

// Kept in memory only; cleared when the page is refreshed.
let apiAuthorization = ''
let latestLoadRequest = 0

async function request(path, options = {}) {
  const res = await fetch(API + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(apiAuthorization
        ? { Authorization: apiAuthorization }
        : {}),
      ...(options.headers || {})
    }
  })

  if (!res.ok) {
    let message = `Request failed (${res.status})`
    try {
      const data = await res.json()
      message = data.message || data.detail || data.error || message
    } catch {}
    throw new Error(message)
  }

  if (res.status === 204) return null
  return res.json()
}

const fmt = n => Number(n || 0).toLocaleString()
const nav = [
  {id:'overview', label:'Overview', icon:LayoutDashboard},
  {id:'students', label:'Students', icon:Users},
  {id:'attendance', label:'Attendance log', icon:ClipboardCheck},
  {id:'holidays', label:'Holidays & Working Days', icon:CalendarDays},
  {id:'reports', label:'Reports & analytics', icon:ChartNoAxesCombined},
]
function App() {
  const [page,setPage] = useState('overview')
  const [students,setStudents] = useState([])
  const [summary,setSummary] = useState({})
  const [low,setLow] = useState([])
  const [daily,setDaily] = useState([])
  const [holidays, setHolidays] = useState([])
    const [holidayForm, setHolidayForm] = useState({
      date: today(),
      name: '',
      type: 'HOLIDAY'
    })
    const [editingHoliday, setEditingHoliday] = useState(null)
  const [date,setDate] = useState(today())
  const [month,setMonth] = useState(today().slice(0,7))
  const [monthly,setMonthly] = useState({})
  const [query,setQuery] = useState('')
  const [notice,setNotice] = useState('')
  const [error,setError] = useState('')
  const [busy,setBusy] = useState(false)
  const [modal,setModal] = useState(false)
  const [editing,setEditing] = useState(null)
  const [form,setForm] = useState({name:'',rollNumber:'',department:'Information Technology',email:'',phone:'',active:true})
  const [statuses,setStatuses] = useState({})
  const [mobileOpen,setMobileOpen] = useState(false)
  const [threshold,setThreshold] = useState(75)
  const [authenticated, setAuthenticated] = useState(false)
  const [username, setUsername] = useState(
  () => localStorage.getItem('attendly-username') || ''
  )
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(
    () => Boolean(localStorage.getItem('attendly-username'))
  )
  const [loginError, setLoginError] = useState('')
  const [loginBusy, setLoginBusy] = useState(false)
  const isAdmin = username.toLowerCase() === 'admin'

  async function handleLogin(e) {
    e.preventDefault()
    setLoginError('')
    setLoginBusy(true)

    try {
      apiAuthorization = 'Basic ' + btoa(`${username}:${password}`)
      await request('/students')
      if (rememberMe) localStorage.setItem('attendly-username', username)
      else localStorage.removeItem('attendly-username')
      setAuthenticated(true)
      setPassword('')
    } catch (e) {
      apiAuthorization = ''
      setLoginError(e.message.includes('(401)') ? 'Invalid username or password.' : e.message)
    } finally {
      setLoginBusy(false)
    }
  }

  function handleLogout() {
    apiAuthorization = ''
    setAuthenticated(false)
    setUsername(rememberMe ? localStorage.getItem('attendly-username') || '' : '')
    setPassword('')
    setError('')
    setNotice('')
  }


  async function loadAll() {
    const requestId = ++latestLoadRequest
    setBusy(true); setError('')
    try {
      const [s, sum, d, l, m, h] = await Promise.all([
        request('/students'),
        request(`/reports/summary?date=${date}`),
        request(`/attendance?date=${date}`),
        request(`/reports/low-attendance?threshold=${threshold}`),
        request(`/reports/monthly?month=${month}`),
        request('/holidays')
      ])
      // Ignore stale responses if the user has selected another date or filter.
      if (requestId !== latestLoadRequest) return
      setStudents(s);setSummary(sum);setDaily(d);setLow(l);setMonthly(m);setHolidays(h)
      const map = {}; d.forEach(r => map[r.studentId] = r.status); setStatuses(map)
    } catch(e) {
      if (requestId === latestLoadRequest) setError(e.message + ' — make sure the Spring Boot API and MongoDB are running.')
    } finally {
      if (requestId === latestLoadRequest) setBusy(false)
    }
  }
  useEffect(() => {
    if (authenticated) loadAll()
  }, [authenticated, date, month, threshold])
if (!authenticated) {
  return (
    <div className="attendly-login-page">
      <style>{`
        .attendly-login-page{min-height:100vh;display:grid;grid-template-columns:1fr 1fr;background:#f6f8fc;font-family:inherit}
        .attendly-login-page *{box-sizing:border-box}
        .attendly-login-visual{position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;padding:52px 9%;color:#fff;background:linear-gradient(145deg,#192d79 0%,#465ce0 58%,#7962dc 100%)}
        .attendly-login-brand{display:flex;align-items:center;gap:12px;position:relative;z-index:2}
        .attendly-login-logo{width:48px;height:48px;border-radius:15px;display:grid;place-items:center;background:rgba(255,255,255,.17);border:1px solid rgba(255,255,255,.2)}
        .attendly-login-brand strong{display:block;font-size:25px;letter-spacing:-.5px}
        .attendly-login-brand small{display:block;margin-top:3px;font-size:9px;letter-spacing:2px;opacity:.78}
        .attendly-login-message{position:relative;z-index:2;max-width:570px}
        .attendly-login-tag{display:inline-flex;align-items:center;gap:8px;padding:9px 13px;border:1px solid rgba(255,255,255,.25);border-radius:30px;background:rgba(255,255,255,.1);font-size:10px;letter-spacing:1px}
        .attendly-login-message h1{font-size:clamp(36px,4.1vw,58px);line-height:1.13;letter-spacing:-1.8px;margin:25px 0 18px}
        .attendly-login-message h1 span{color:#cbd5ff}
        .attendly-login-message p{max-width:470px;color:#e0e6ff;font-size:15px;line-height:1.8}
        .attendly-login-benefits{display:grid;gap:17px;margin-top:30px}
        .attendly-login-benefits div{display:flex;align-items:center;gap:11px;font-size:14px;color:#f1f3ff}
        .attendly-login-benefits svg{color:#a9f2d1}
        .attendly-login-copy{position:relative;z-index:2;font-size:11px;opacity:.72}
        .attendly-login-orbit{position:absolute;border:1px solid rgba(255,255,255,.13);border-radius:50%;pointer-events:none}
        .attendly-login-orbit.one{width:420px;height:420px;right:-190px;top:15%}
        .attendly-login-orbit.two{width:290px;height:290px;right:-125px;top:25%}
        .attendly-login-panel{position:relative;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:55px 38px 65px}
        .attendly-login-card{width:100%;max-width:430px}
        .attendly-login-mobile-brand{display:none}
        .attendly-login-eyebrow{font-size:10px;font-weight:800;letter-spacing:2px;color:#5367e8}
        .attendly-login-title{margin:12px 0 8px;color:#1d2942;font-size:31px;letter-spacing:-.8px}
        .attendly-login-subtitle{margin:0 0 29px;color:#7b8498;font-size:14px;line-height:1.6}
        .attendly-login-form{display:grid;gap:20px}
        .attendly-login-form>label{display:grid;gap:9px;color:#34405a;font-size:13px;font-weight:650}
        .attendly-login-form input:not([type=checkbox]){width:100%;height:51px;padding:0 15px;border:1px solid #dfe3ed;border-radius:9px;background:#fff;color:#25314a;font:inherit;outline:none}
        .attendly-login-form input:focus{border-color:#5367e8;box-shadow:0 0 0 3px rgba(83,103,232,.1)}
        .attendly-login-password{position:relative}
        .attendly-login-password input{padding-right:48px!important}
        .attendly-login-eye{position:absolute;right:10px;top:50%;transform:translateY(-50%);border:0;background:transparent;color:#778198;cursor:pointer;padding:8px;display:grid;place-items:center}
        .attendly-remember{display:flex!important;align-items:center;gap:9px!important;font-weight:500!important;color:#667085!important;cursor:pointer}
        .attendly-remember input{width:16px;height:16px;accent-color:#5367e8}
        .attendly-login-submit{height:52px;border:0;border-radius:10px;background:linear-gradient(100deg,#5367e8,#705ce2);color:white;font-size:14px;font-weight:750;display:flex;align-items:center;justify-content:center;gap:10px;cursor:pointer;box-shadow:0 8px 18px rgba(83,103,232,.2);transition:.2s}
        .attendly-login-submit:hover{transform:translateY(-2px);box-shadow:0 11px 23px rgba(83,103,232,.28)}
        .attendly-login-submit:disabled{opacity:.7;cursor:wait;transform:none}
        .attendly-login-security{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:28px;color:#8992a5;font-size:11px;text-align:center}
        .attendly-login-security svg{color:#36a77b;flex-shrink:0}
        .attendly-login-footer{position:absolute;bottom:20px;color:#929bad;font-size:11px}
        .attendly-spin{animation:attendly-spin 1s linear infinite}
        @keyframes attendly-spin{to{transform:rotate(360deg)}}
        @media(max-width:850px){.attendly-login-page{grid-template-columns:1fr}.attendly-login-visual{display:none}.attendly-login-panel{min-height:100vh;padding:35px 22px 65px}.attendly-login-mobile-brand{display:flex;align-items:center;gap:11px;margin-bottom:48px;color:#1d2942;font-size:23px;font-weight:800}.attendly-login-mobile-brand .attendly-login-logo{background:#5367e8;color:#fff}.attendly-login-title{font-size:27px}}
      `}</style>

      <section className="attendly-login-visual">
        <div className="attendly-login-brand">
          <div className="attendly-login-logo"><GraduationCap size={27}/></div>
          <div><strong>Attendly</strong><small>STUDENT MANAGEMENT</small></div>
        </div>

        <div className="attendly-login-message">
          <span className="attendly-login-tag"><ShieldCheck size={15}/> SMART CAMPUS MANAGEMENT</span>
          <h1>Manage attendance.<br/><span>Empower education.</span></h1>
          <p>A smarter way to manage students, track attendance and understand academic performance — all in one place.</p>
          <div className="attendly-login-benefits">
            <div><CheckCircle2 size={18}/> Easy attendance tracking</div>
            <div><CheckCircle2 size={18}/> Real-time student records</div>
            <div><CheckCircle2 size={18}/> Reports and analytics</div>
          </div>
        </div>

        <div className="attendly-login-copy">© 2026 Attendly · Student Attendance Log</div>
        <div className="attendly-login-orbit one"/>
        <div className="attendly-login-orbit two"/>
      </section>

      <section className="attendly-login-panel">
    
      <div className="attendly-login-card">
          <div className="attendly-login-mobile-brand">
            <div className="attendly-login-logo"><GraduationCap size={25}/></div>
            Attendly
          </div>

          <div className="attendly-login-eyebrow">WELCOME BACK</div>
          <h2 className="attendly-login-title">Sign in to your account</h2>
          <p className="attendly-login-subtitle">Enter your credentials to access your attendance workspace.</p>

          {loginError && (
            <div className="alert error">
              <AlertTriangle size={18}/>
              <span>{loginError}</span>
            </div>
          )}

          <form className="attendly-login-form" onSubmit={handleLogin}>
            <label>
              Username
              <input required autoComplete="username" value={username}
                onChange={e=>setUsername(e.target.value)} placeholder="Enter your username"/>
            </label>

            <label>
              Password
              <div className="attendly-login-password">
                <input required type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password" value={password}
                  onChange={e=>setPassword(e.target.value)} placeholder="Enter your password"/>
                <button type="button" className="attendly-login-eye"
                  onClick={()=>setShowPassword(v=>!v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <EyeOff size={19}/> : <Eye size={19}/>}
                </button>
              </div>
            </label>

            <label className="attendly-remember">
              <input type="checkbox" checked={rememberMe}
                onChange={e=>setRememberMe(e.target.checked)}/>
              Remember username
            </label>

            <button className="attendly-login-submit" type="submit" disabled={loginBusy}>
              {loginBusy ? <><RefreshCw size={17} className="attendly-spin"/> Signing in...</> : <>Sign in to Attendly <ChevronRight size={18}/></>}
            </button>
          </form>

          <div className="attendly-login-security">
            <ShieldCheck size={17}/> Your account is protected by secure authentication.
          </div>
        </div>
        <div className="attendly-login-footer">© 2026 Attendly. All rights reserved.</div>
      </section>
    </div>
  )
}
  const activeStudents = students.filter(s=>s.active)
  const filtered = students.filter(s => `${s.name} ${s.rollNumber} ${s.department}`.toLowerCase().includes(query.toLowerCase()))
  const markedCount = Object.keys(statuses).filter(id=>statuses[id]).length
  const presentCount = Object.values(statuses).filter(s=>s==='PRESENT').length
  const absentCount = Object.values(statuses).filter(s=>s==='ABSENT').length
  const lateCount = Object.values(statuses).filter(s=>s==='LATE').length
  const chartData = [
    {name:'Present', count:summary.present||0}, {name:'Late',count:summary.late||0}, {name:'Absent',count:summary.absent||0}, {name:'Unmarked',count:summary.unmarked||0}
  ]
  const recentAttendance = [...daily]
    .sort((a, b) => String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || '')))
    .slice(0, 6)
  function openAdd() { setEditing(null); setForm({name:'',rollNumber:'',department:'Information Technology',email:'',phone:'',active:true}); setModal(true) }
  function openEdit(s) { setEditing(s); setForm({...s}); setModal(true) }
  async function saveStudent(e) {
    e.preventDefault(); setError(''); setNotice('')
    try {
      await request(editing?`/students/${editing.id}`:'/students',{method:editing?'PUT':'POST',body:JSON.stringify(form)})
      setModal(false); setNotice(editing?'Student updated successfully':'Student added successfully'); await loadAll()
    } catch(e) { setError(e.message) }
  }
  async function deleteStudent(s) {
    if (!confirm(`Delete ${s.name} (${s.rollNumber}) and their attendance history?`)) return
    try { await request(`/students/${s.id}`,{method:'DELETE'}); setNotice('Student deleted'); await loadAll() } catch(e) { setError(e.message) }
  }
  async function saveAttendance() {
    setError(''); setNotice('')
    const records = activeStudents.filter(s=>statuses[s.id]).map(s=>({studentId:s.id,status:statuses[s.id],note:''}))
    if (!records.length) { setError('Mark at least one student before saving.'); return }
    try {
      await request('/attendance/bulk',{method:'POST',body:JSON.stringify({date,records})})
      setNotice(`Saved attendance for ${records.length} students`); await loadAll()
    } catch(e) { setError(e.message) }
  }
      function resetHolidayForm() {
      setHolidayForm({
        date: today(),
        name: '',
        type: 'HOLIDAY'
      })
      setEditingHoliday(null)
    }

    function editHoliday(item) {
      setEditingHoliday(item)
      setHolidayForm({
        date: item.date,
        name: item.name,
        type: item.type
      })
    }

    async function saveHoliday(e) {
      e.preventDefault()
      setError('')
      setNotice('')

      try {
        const path = editingHoliday
          ? `/holidays/${editingHoliday.id}`
          : '/holidays'

        await request(path, {
          method: editingHoliday ? 'PUT' : 'POST',
          body: JSON.stringify(holidayForm)
        })

        setNotice(
          editingHoliday
            ? 'Calendar entry updated successfully'
            : 'Calendar entry added successfully'
        )

        resetHolidayForm()
        await loadAll()

      } catch (e) {
        setError(e.message)
      }
    }

    async function deleteHoliday(item) {
      if (!confirm(`Delete "${item.name}" from the calendar?`)) return

      try {
        await request(`/holidays/${item.id}`, {
          method: 'DELETE'
        })

        setNotice('Calendar entry deleted successfully')

        if (editingHoliday?.id === item.id) {
          resetHolidayForm()
        }

        await loadAll()

      } catch (e) {
        setError(e.message)
      }
    }
  async function exportCsv() {
    try {
      const rows = await request(`/attendance?date=${date}`)
      const data = [['Date','Roll Number','Student Name','Status','Note'], ...rows.map(r=>[r.date,r.rollNumber,r.studentName,r.status,r.note||''])]
      const csv = data.map(row=>row.map(v=>`"${String(v??'').replaceAll('"','""')}"`).join(',')).join('\r\n')
      const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'})); const a=document.createElement('a'); a.href=url; a.download=`attendance-${date}.csv`; a.click(); URL.revokeObjectURL(url)
    } catch(e) { setError(e.message) }
  }
  const title = nav.find(n=>n.id===page)?.label || 'Overview'
  return <div className="app-shell">
    <style>{`
      .attendly-insights-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:20px;margin:20px 0}
      .attendly-activity-list{display:grid}
      .attendly-activity-row{display:flex;align-items:center;gap:11px;padding:12px 2px;border-bottom:1px solid #f0f2f6}
      .attendly-activity-row:last-child{border-bottom:0}
      .attendly-activity-dot{width:9px;height:9px;flex:0 0 9px;border-radius:50%;background:#98a2b3}
      .attendly-activity-dot.present{background:#20a477}.attendly-activity-dot.late{background:#e5a33b}.attendly-activity-dot.absent{background:#df626b}
      .attendly-activity-copy{display:grid;gap:4px;min-width:0;flex:1}
      .attendly-activity-copy strong{font-size:12px;color:#34405a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .attendly-activity-copy small{font-size:10px;color:#929bad}
      .attendly-activity-status{font-size:10px;font-weight:750;color:#7c8799}
      .attendly-activity-status.present{color:#16845f}.attendly-activity-status.late{color:#b77a1e}.attendly-activity-status.absent{color:#c34e59}
    `}</style>
    <aside className={`sidebar ${mobileOpen?'open':''}`}>
      <div className="brand"><div className="brand-icon"><GraduationCap size={23}/></div><div><strong>Attendly</strong><span>STUDENT MANAGEMENT</span></div></div>
      <div className="workspace"><div className="workspace-avatar">SC</div><div><strong>Sunrise College</strong><small>{isAdmin ? 'Administrator workspace' : 'Staff workspace'}</small></div><ChevronRight size={16}/></div>
      <div className="nav-caption">WORKSPACE</div>
      <nav>{nav.map(n=><button key={n.id} className={`nav-item ${page===n.id?'active':''}`} onClick={()=>{setPage(n.id);setMobileOpen(false)}}><n.icon size={18}/><span>{n.label}</span>{n.id==='reports'&&low.length>0&&<em>{low.length}</em>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><Bell size={16}/></div><strong>Stay on track</strong><p>Review low-attendance students regularly.</p><button onClick={()=>setPage('reports')}>View alerts <ChevronRight size={14}/></button></div><div className="profile"><div className="profile-avatar">{username.slice(0, 2).toUpperCase()}</div><div><strong>{username}</strong> <small>{isAdmin ? 'Administrator' : 'Staff'}</small></div><span className="online-dot"/></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><button className="icon-button mobile-menu" onClick={()=>setMobileOpen(!mobileOpen)}><Menu/></button><div className="breadcrumbs">Workspace <span>/</span> <strong>{title}</strong></div><div className="top-actions"><div className="date-chip"><CalendarDays size={16}/><span>{new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}</span></div><button className="icon-button" title="Refresh data" onClick={loadAll}><RefreshCw size={17}/></button><div className="top-avatar">{username.slice(0, 2).toUpperCase()}</div><button className="outline-button" onClick={handleLogout}>Logout</button></div></header>
      <div className="content">
        <div className="page-heading"><div><div className="eyebrow">ACADEMIC OVERVIEW</div><h1>{page==='overview'?`Welcome back, ${username} 👋`:title}</h1><p>{page==='overview'? 'Here’s what’s happening with attendance today.': page==='students'? 'Manage your student directory and student details.': page==='attendance'? 'Mark and review attendance for your class.': page==='holidays'? 'Manage holidays and selected working Saturdays.': 'Understand attendance patterns and identify students who need support.'}</p></div><div className="heading-actions">{page==='students'&&isAdmin && (<button className="primary-button" onClick={openAdd}><Plus size={17}/> Add student</button>)}{page==='overview'&&<button className="primary-button" onClick={()=>setPage('attendance')}><ClipboardCheck size={17}/> Take attendance</button>}</div></div>
        {error&&<div className="alert error"><AlertTriangle size={18}/><span>{error}</span><button onClick={()=>setError('')}>×</button></div>}
        {notice&&<div className="alert success"><CheckCircle2 size={18}/><span>{notice}</span><button onClick={()=>setNotice('')}>×</button></div>}
        {busy&&<div className="loading-line">Refreshing data…</div>}
        {page==='overview'&&<>
          <div className="stats-grid">
            <Stat icon={Users} label="Total students" value={fmt(summary.totalStudents)} foot="Active student records" tone="blue"/>
            <Stat icon={CheckCircle2} label="Present today" value={fmt(summary.present)} foot={`${summary.late||0} marked late`} tone="green"/>
            <Stat icon={XCircle} label="Absent today" value={fmt(summary.absent)} foot={`${summary.unmarked||0} not marked yet`} tone="red"/>
            <Stat icon={ChartNoAxesCombined} label="Attendance rate" value={`${summary.attendanceRate||0}%`} foot="Based on marked records" tone="purple"/>
          </div>
          <div className="attendly-insights-grid">
            <section className="panel attendly-insight-panel">
              <div className="panel-heading">
                <div><h2>Attendance activity</h2><p>{busy ? 'Updating records…' : `Records for ${date}`}</p></div>
                <span className="attendly-insight-total">{daily.length} records</span>
              </div>
              {recentAttendance.length === 0 ? (
                <Empty icon={ClipboardCheck} title="No attendance recorded" text="Saved attendance marks for this date will appear here."/>
              ) : (
                <div className="attendly-activity-list">
                  {recentAttendance.map((record, index) => (
                    <div className="attendly-activity-row" key={record.id || record.studentId || index}>
                      <span className={`attendly-activity-dot ${String(record.status || '').toLowerCase()}`}/>
                      <div className="attendly-activity-copy">
                        <strong>{record.studentName || students.find(student => student.id === record.studentId)?.name || 'Student record'}</strong>
                        <small>{record.rollNumber || 'Attendance'} · {record.status || 'Marked'}</small>
                      </div>
                      <span className={`attendly-activity-status ${String(record.status || '').toLowerCase()}`}>{record.status || 'Marked'}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
          <div className="dashboard-grid">
            <section className="panel chart-panel"><div className="panel-heading"><div><h2>Attendance overview</h2><p>Daily attendance distribution</p></div><div className="date-input-wrap"><CalendarDays size={15}/><input type="date" value={date} onChange={e=>setDate(e.target.value)}/></div></div><div className="chart-area"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} barSize={34}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5"/><XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill:'#7d8798',fontSize:12}}/><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{fill:'#7d8798',fontSize:12}}/><Tooltip cursor={{fill:'#f5f7fb'}}/><Bar dataKey="count" fill="#5367e8" radius={[7,7,0,0]}/></BarChart></ResponsiveContainer></div><div className="chart-legend"><span><i className="dot green-dot"/>Present</span><span><i className="dot red-dot"/>Absent</span><span><i className="dot amber-dot"/>Late</span><span><i className="dot gray-dot"/>Unmarked</span></div></section>
            <section className="panel"><div className="panel-heading"><div><h2>Attendance snapshot</h2><p>{date}</p></div><button className="text-button" onClick={()=>setPage('attendance')}>View log <ChevronRight size={14}/></button></div><div className="snapshot-total"><strong>{summary.attendanceRate||0}%</strong><span>attendance rate</span></div><div className="progress-track"><div className="progress-fill" style={{width:`${Math.min(100,summary.attendanceRate||0)}%`}}/></div><div className="snapshot-row"><span><i className="dot green-dot"/>Present</span><strong>{summary.present||0}</strong></div><div className="snapshot-row"><span><i className="dot amber-dot"/>Late</span><strong>{summary.late||0}</strong></div><div className="snapshot-row"><span><i className="dot red-dot"/>Absent</span><strong>{summary.absent||0}</strong></div><div className="snapshot-row"><span><i className="dot gray-dot"/>Not marked</span><strong>{summary.unmarked||0}</strong></div></section>
          </div>
          <section className="panel table-panel"><div className="panel-heading"><div><h2>Students needing attention</h2><p>Attendance below {threshold}%</p></div><button className="text-button" onClick={()=>setPage('reports')}>View all alerts <ChevronRight size={14}/></button></div>{low.length===0?<Empty icon={CheckCircle2} title="No low-attendance alerts" text="Once enough attendance is recorded, students below the threshold will appear here."/>:<StudentTable students={low.slice(0,5)} onEdit={()=>setPage('reports')} onDelete={()=>setPage('reports')} compact/>}</section>
        </>}
        {page==='students'&&<section className="panel table-panel"><div className="panel-heading"><div><h2>Student directory <span className="count-pill">{students.length}</span></h2><p>All reistered students</p></div><div className="search-box"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search name, roll no..."/></div></div><StudentTable students={filtered} onEdit={openEdit} onDelete={deleteStudent} showActions={isAdmin}/>{filtered.length===0&&<Empty icon={Users} title="No students found" text="Add a student or change your search."/>}</section>}
        {page==='attendance'&&<section className="panel table-panel"><div className="panel-heading attendance-heading"><div><h2>Daily attendance</h2><p>Choose a status for each active student, then save.</p></div><div className="date-input-wrap"><CalendarDays size={15}/><input type="date" value={date} onChange={e=>setDate(e.target.value)}/></div></div><div className="attendance-toolbar"><div className="attendance-counts"><span className="count-green">{presentCount} present</span><span className="count-amber">{lateCount} late</span><span className="count-red">{absentCount} absent</span><span className="count-muted">{Math.max(0,activeStudents.length-markedCount)} unmarked</span></div><div className="quick-actions"><button className="outline-button" onClick={()=>setStatuses(Object.fromEntries(activeStudents.map(s=>[s.id,'PRESENT'])))}>Mark all present</button><button className="primary-button" onClick={saveAttendance}><CheckCircle2 size={16}/> Save attendance</button></div></div>{activeStudents.length===0?<Empty icon={Users} title="No active students" text="Add students before taking attendance."/>:<div className="table-scroll"><table><thead><tr><th>STUDENT</th><th>ROLL NUMBER</th><th>DEPARTMENT</th><th>ATTENDANCE STATUS</th></tr></thead><tbody>{activeStudents.map(s=><tr key={s.id}><td><div className="student-cell"><div className="student-avatar">{s.name.split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase()}</div><div><strong>{s.name}</strong><small>{s.email||'No email added'}</small></div></div></td><td><span className="roll">{s.rollNumber}</span></td><td>{s.department}</td><td><div className="status-picker">{[['PRESENT','P'],['ABSENT','A'],['LATE','L']].map(([v,l])=><button key={v} className={`${statuses[s.id]===v?'selected ':''}${v.toLowerCase()}`} onClick={()=>setStatuses(old=>({...old,[s.id]:v}))}>{l}</button>)}</div></td></tr>)}</tbody></table></div>}</section>}
        
{page === 'holidays' && (
  <div className="dashboard-grid">

    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>{editingHoliday ? 'Edit calendar entry' : 'Add calendar entry'}</h2>
          <p>Add a holiday or select a working Saturday.</p>
        </div>
        <CalendarDays size={22}/>
      </div>

      <form className="modal" onSubmit={saveHoliday}>
        <label>
          Date *
          <input
            type="date"
            required
            value={holidayForm.date}
            onChange={e => setHolidayForm({
              ...holidayForm,
              date: e.target.value
            })}
          />
        </label>

        <label>
          Name *
          <input
            required
            value={holidayForm.name}
            onChange={e => setHolidayForm({
              ...holidayForm,
              name: e.target.value
            })}
            placeholder="e.g. Pongal Holiday"
          />
        </label>

        <label>
          Calendar type *
          <select
            value={holidayForm.type}
            onChange={e => setHolidayForm({
              ...holidayForm,
              type: e.target.value
            })}
          >
            <option value="HOLIDAY">Holiday</option>
            <option value="WORKING_SATURDAY">Working Saturday</option>
          </select>
        </label>

        <div className="modal-actions">
          {editingHoliday && (
            <button
              type="button"
              className="outline-button"
              onClick={resetHolidayForm}
            >
              Cancel edit
            </button>
          )}

          <button type="submit" className="primary-button">
            {editingHoliday ? 'Update entry' : 'Add entry'}
          </button>
        </div>
      </form>
    </section>

    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>Calendar summary</h2>
          <p>Registered calendar entries</p>
        </div>
        <CalendarDays size={22}/>
      </div>

      <div className="snapshot-row">
        <span>Declared holidays</span>
        <strong>
          {holidays.filter(h => h.type === 'HOLIDAY').length}
        </strong>
      </div>

      <div className="snapshot-row">
        <span>Working Saturdays</span>
        <strong>
          {holidays.filter(h => h.type === 'WORKING_SATURDAY').length}
        </strong>
      </div>

      <div className="snapshot-row">
        <span>Total entries</span>
        <strong>{holidays.length}</strong>
      </div>
    </section>

    <section className="panel table-panel">
      <div className="panel-heading">
        <div>
          <h2>Holidays</h2>
          <p>Declared college holidays</p>
        </div>
      </div>

      {holidays.filter(h => h.type === 'HOLIDAY').length === 0 ? (
        <Empty
          icon={CalendarDays}
          title="No holidays added"
          text="Your declared holidays will appear here."
        />
      ) : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>DATE</th>
                <th>HOLIDAY NAME</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {holidays
                .filter(h => h.type === 'HOLIDAY')
                .map(item => (
                  <tr key={item.id}>
                    <td>{item.date}</td>
                    <td>{item.name}</td>
                    <td>
                      <div className="row-actions">
                        <button onClick={() => editHoliday(item)} title="Edit">
                          <Pencil size={15}/>
                        </button>
                        <button onClick={() => deleteHoliday(item)} title="Delete">
                          <Trash2 size={15}/>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </section>

    <section className="panel table-panel">
      <div className="panel-heading">
        <div>
          <h2>Selected working Saturdays</h2>
          <p>Saturdays specifically approved as working days</p>
        </div>
      </div>

      {holidays.filter(h => h.type === 'WORKING_SATURDAY').length === 0 ? (
        <Empty
          icon={CalendarDays}
          title="No working Saturdays selected"
          text="Select a Saturday using the form above."
        />
      ) : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>DATE</th>
                <th>DESCRIPTION</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {holidays
                .filter(h => h.type === 'WORKING_SATURDAY')
                .map(item => (
                  <tr key={item.id}>
                    <td>{item.date}</td>
                    <td>{item.name}</td>
                    <td>
                      <div className="row-actions">
                        <button onClick={() => editHoliday(item)} title="Edit">
                          <Pencil size={15}/>
                        </button>
                        <button onClick={() => deleteHoliday(item)} title="Delete">
                          <Trash2 size={15}/>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </section>

  </div>
)}

        {page==='reports'&&<><div className="stats-grid report-stats"><Stat icon={CalendarDays} label="Monthly records" value={fmt(monthly.totalMarks)} foot={month} tone="blue"/><Stat icon={CheckCircle2} label="Present + late" value={fmt(monthly.presentOrLate)} foot="Attendance marks" tone="green"/><Stat icon={XCircle} label="Absent records" value={fmt(monthly.absent)} foot="Attendance marks" tone="red"/><Stat icon={ChartNoAxesCombined} label="Monthly rate" value={`${monthly.attendanceRate||0}%`} foot="Across recorded marks" tone="purple"/></div><section className="panel report-panel"><div className="panel-heading"><div><h2>Reports & analytics</h2><p>Choose a month and export daily records.</p></div><div className="report-controls"><input type="month" value={month} onChange={e=>setMonth(e.target.value)}/><button className="outline-button" onClick={exportCsv}><Download size={16}/> Export daily CSV</button></div></div><div className="threshold-row"><div><strong>Low-attendance threshold</strong><p>Students below this percentage appear in the alert list.</p></div><div className="threshold-control"><input type="number" min="0" max="100" value={threshold} onChange={e=>setThreshold(Math.min(100,Math.max(0,Number(e.target.value))))}/><span>%</span></div></div></section><section className="panel table-panel"><div className="panel-heading"><div><h2><AlertTriangle size={18} className="inline-icon"/> Low-attendance alerts <span className="count-pill">{low.length}</span></h2><p>Based on recorded attendance history; unmarked days are not counted.</p></div></div>{low.length===0?<Empty icon={CheckCircle2} title="No students below threshold" text="No recorded student currently falls below your chosen percentage."/>:<div className="table-scroll"><table><thead><tr><th>STUDENT</th><th>ROLL NUMBER</th><th>CLASSES MARKED</th><th>ATTENDANCE</th></tr></thead><tbody>{low.map(s=><tr key={s.studentId}><td><div className="student-cell"><div className="student-avatar">{s.name.split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase()}</div><div><strong>{s.name}</strong><small>{s.department}</small></div></div></td><td><span className="roll">{s.rollNumber}</span></td><td>{s.classesMarked}</td><td><div className="percentage-cell"><strong>{s.attendancePercentage}%</strong><div className="mini-progress"><i style={{width:`${s.attendancePercentage}%`}}/></div></div></td></tr>)}</tbody></table></div>}</section></>}
        <footer className="footer"><span>© 2026 Attendly · Student Attendance Log</span><span><i className="online-dot"/> Connected to attendance workspace</span></footer>
      </div>
    </main>
    {modal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(false)}}><form className="modal" onSubmit={saveStudent}><div className="modal-head"><div><h2>{editing?'Edit student':'Add new student'}</h2><p>Enter the student details below.</p></div><button type="button" className="icon-button" onClick={()=>setModal(false)}>×</button></div><label>Full name *<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Priya Kumar"/></label><label>Roll number *<input required value={form.rollNumber} onChange={e=>setForm({...form,rollNumber:e.target.value})} placeholder="e.g. IT2026001"/></label><label>Department *<select required value={form.department} onChange={e=>setForm({...form,department:e.target.value})}>{['Information Technology','Computer Science','Electronics','Mechanical','Civil','Electrical','Business Administration','Other'].map(x=><option key={x}>{x}</option>)}</select></label><div className="form-two"><label>Email<input type="email" value={form.email||''} onChange={e=>setForm({...form,email:e.target.value})} placeholder="student@example.com"/></label><label>Phone<input value={form.phone||''} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="Phone number"/></label></div>{editing&&<label className="checkbox-label"><input type="checkbox" checked={form.active} onChange={e=>setForm({...form,active:e.target.checked})}/> Active student</label>}<div className="modal-actions"><button type="button" className="outline-button" onClick={()=>setModal(false)}>Cancel</button><button className="primary-button" type="submit">{editing?'Save changes':'Add student'}</button></div></form></div>}
  </div>
}
function Stat({icon:Icon,label,value,foot,tone}) { return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={20}/></div><span className="stat-label">{label}</span><strong className="stat-value">{value}</strong><span className="stat-foot">{foot}</span></div> }
function Empty({icon:Icon,title,text}) { return <div className="empty-state"><div><Icon size={23}/></div><strong>{title}</strong><p>{text}</p></div> }
function StudentTable({students,onEdit,onDelete,compact=false, showActions = true}) { return <div className="table-scroll"><table><thead><tr><th>STUDENT</th><th>ROLL NUMBER</th><th>DEPARTMENT</th><th>STATUS</th>{!compact && showActions && <th>ACTIONS</th >}</tr></thead><tbody>{students.map(s=><tr key={s.id||s.studentId}><td><div className="student-cell"><div className="student-avatar">{(s.name||'Student').split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase()}</div><div><strong>{s.name}</strong><small>{s.email||'Student record'}</small></div></div></td><td><span className="roll">{s.rollNumber}</span></td><td>{s.department}</td><td>{compact?<span className="badge badge-danger">{s.attendancePercentage}% attendance</span>:<span className={`badge ${s.active?'badge-success':'badge-muted'}`}><i/> {s.active?'Active':'Inactive'}</span>}</td>{!compact && showActions && <td><div className="row-actions"><button title="Edit student" onClick={()=>onEdit(s)}><Pencil size={15}/></button><button title="Delete student" onClick={()=>onDelete(s)}><Trash2 size={15}/></button></div></td>}</tr>)}</tbody></table></div> }
export default App
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity, ArrowDownRight, ArrowUpRight, CheckCheck, CircleHelp, Clock3,
  FilePlus2, Filter, LifeBuoy, LogOut, Pencil, Plus, RefreshCw, Search,
  TicketCheck, Trash2, Users,
} from 'lucide-react'
import AuthPanel from './components/AuthPanel.jsx'
import TicketForm from './components/TicketForm.jsx'
import { useSession } from './hooks/useSession.js'
import { api } from './lib/api.js'
import { supabase } from './lib/supabase.js'

const statusOptions = ['All tickets', 'Open', 'In Progress', 'Resolved']

function displayDate(value) {
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(value))
}

function initials(email = '') {
  return email.split('@')[0].split(/[._-]/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('') || 'TD'
}

function StatusPill({ status }) {
  return <span className={`status-pill status-${status.toLowerCase().replaceAll(' ', '-')}`}><span />{status}</span>
}

function PriorityPill({ priority }) {
  return <span className={`priority-pill priority-${priority.toLowerCase()}`}>{priority === 'High' ? <ArrowUpRight size={14} /> : priority === 'Low' ? <ArrowDownRight size={14} /> : <Activity size={14} />}{priority}</span>
}

function ConfigMissing() {
  return (
    <main className="config-screen">
      <div className="config-card">
        <span className="brand-mark"><LifeBuoy size={21} strokeWidth={2.4} /></span>
        <span className="eyebrow">One quick setup step</span>
        <h1>Connect Ticket Desk to Supabase</h1>
        <p>Add the Supabase project URL and publishable/anon key to <code>frontend/.env</code>, then restart the Vite server.</p>
        <pre>VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co<br />VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY</pre>
      </div>
    </main>
  )
}

function LoadingScreen() {
  return <main className="loading-screen"><span className="loading-spinner" />Loading your workspace…</main>
}

export default function App() {
  const { session, loading: sessionLoading } = useSession()
  const [tickets, setTickets] = useState([])
  const [ticketsLoading, setTicketsLoading] = useState(false)
  const [listError, setListError] = useState('')
  const [search, setSearch] = useState('')
  const [activeStatus, setActiveStatus] = useState('All tickets')
  const [editingTicket, setEditingTicket] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [actionBusy, setActionBusy] = useState(false)

  const loadTickets = useCallback(async () => {
    if (!session) return
    setTicketsLoading(true)
    setListError('')
    try {
      const result = await api('/tickets', session)
      setTickets(result)
    } catch (error) {
      setListError(error.message)
    } finally {
      setTicketsLoading(false)
    }
  }, [session])

  useEffect(() => {
    if (session) loadTickets()
    else setTickets([])
  }, [session, loadTickets])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(''), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])

  const counts = useMemo(() => ({
    all: tickets.length,
    open: tickets.filter((ticket) => ticket.status === 'Open').length,
    progress: tickets.filter((ticket) => ticket.status === 'In Progress').length,
    resolved: tickets.filter((ticket) => ticket.status === 'Resolved').length,
  }), [tickets])

  const filteredTickets = useMemo(() => {
    const query = search.trim().toLowerCase()
    return tickets.filter((ticket) => {
      const statusMatches = activeStatus === 'All tickets' || ticket.status === activeStatus
      const searchMatches = !query || [ticket.subject, ticket.requester_name, ticket.requester_email, ticket.category].some((value) => value.toLowerCase().includes(query))
      return statusMatches && searchMatches
    })
  }, [tickets, search, activeStatus])

  async function saveTicket(values) {
    if (editingTicket) {
      await api(`/tickets/${editingTicket.id}`, session, { method: 'PUT', body: JSON.stringify(values) })
      setToast('Ticket updated successfully.')
    } else {
      await api('/tickets', session, { method: 'POST', body: JSON.stringify(values) })
      setToast('Ticket created successfully.')
    }
    setFormOpen(false)
    setEditingTicket(null)
    await loadTickets()
  }

  async function deleteTicket(ticket) {
    if (!window.confirm(`Delete “${ticket.subject}”? This cannot be undone.`)) return
    setActionBusy(true)
    try {
      await api(`/tickets/${ticket.id}`, session, { method: 'DELETE' })
      setToast('Ticket deleted.')
      await loadTickets()
    } catch (error) {
      setToast(error.message)
    } finally {
      setActionBusy(false)
    }
  }

  function openCreateForm() {
    setEditingTicket(null)
    setFormOpen(true)
  }

  function openEditForm(ticket) {
    setEditingTicket(ticket)
    setFormOpen(true)
  }

  async function signOut() {
    await supabase.auth.signOut()
  }

  if (!supabase) return <ConfigMissing />
  if (sessionLoading) return <LoadingScreen />
  if (!session) return <AuthPanel />

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#home" aria-label="Ticket Desk home">
          <span className="brand-mark"><LifeBuoy size={21} strokeWidth={2.4} /></span>
          <span>ticket<span className="brand-accent">desk</span></span>
        </a>

        <div className="workspace-label">WORKSPACE</div>
        <button className="sidebar-link sidebar-link-active" type="button"><TicketCheck size={18} /> Overview <span className="nav-count">{counts.all}</span></button>

        <div className="sidebar-section-label">TICKET STATUS</div>
        <button className={`sidebar-link ${activeStatus === 'Open' ? 'sidebar-link-selected' : ''}`} type="button" onClick={() => setActiveStatus(activeStatus === 'Open' ? 'All tickets' : 'Open')}><span className="nav-dot nav-dot-open" /> Open <span className="nav-count">{counts.open}</span></button>
        <button className={`sidebar-link ${activeStatus === 'In Progress' ? 'sidebar-link-selected' : ''}`} type="button" onClick={() => setActiveStatus(activeStatus === 'In Progress' ? 'All tickets' : 'In Progress')}><span className="nav-dot nav-dot-progress" /> In progress <span className="nav-count">{counts.progress}</span></button>
        <button className={`sidebar-link ${activeStatus === 'Resolved' ? 'sidebar-link-selected' : ''}`} type="button" onClick={() => setActiveStatus(activeStatus === 'Resolved' ? 'All tickets' : 'Resolved')}><span className="nav-dot nav-dot-resolved" /> Resolved <span className="nav-count">{counts.resolved}</span></button>

        <div className="sidebar-bottom-card">
          <div className="sidebar-bottom-icon"><Users size={17} /></div>
          <div><strong>Shared team board</strong><span>Every signed-in user can help.</span></div>
        </div>
        <div className="sidebar-account">
          <div className="avatar">{initials(session.user.email)}</div>
          <div className="account-details"><strong>{session.user.email.split('@')[0]}</strong><span>Team member</span></div>
          <button className="icon-button signout-button" onClick={signOut} type="button" aria-label="Sign out" title="Sign out"><LogOut size={17} /></button>
        </div>
      </aside>

      <main className="main-content" id="home">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-divider">/</span><strong>Overview</strong></div>
          <div className="topbar-right"><div className="avatar avatar-small">{initials(session.user.email)}</div></div>
        </header>

        <div className="content-wrap">
          <section className="page-heading">
            <div>
              <span className="eyebrow">YOUR TEAM, IN ONE VIEW</span>
              <h1>Ticket overview</h1>
              <p>Here’s what’s happening across your support queue.</p>
            </div>
            <button className="button button-primary create-button" onClick={openCreateForm} type="button"><Plus size={18} /> New ticket</button>
          </section>

          <section className="overview-grid" aria-label="Ticket summary">
            <article className="metric-card metric-card-total"><div className="metric-top"><span>Total tickets</span><span className="metric-icon metric-icon-blue"><TicketCheck size={18} /></span></div><strong>{counts.all}</strong><span className="metric-foot">Across your shared workspace</span></article>
            <article className="metric-card"><div className="metric-top"><span>Open</span><span className="metric-icon metric-icon-orange"><CircleHelp size={18} /></span></div><strong>{counts.open}</strong><span className="metric-foot">Waiting for a first response</span></article>
            <article className="metric-card"><div className="metric-top"><span>In progress</span><span className="metric-icon metric-icon-violet"><Activity size={18} /></span></div><strong>{counts.progress}</strong><span className="metric-foot">Being worked on right now</span></article>
            <article className="metric-card"><div className="metric-top"><span>Resolved</span><span className="metric-icon metric-icon-green"><CheckCheck size={18} /></span></div><strong>{counts.resolved}</strong><span className="metric-foot">Closed with a solution</span></article>
          </section>

          <section className="tickets-panel">
            <div className="panel-heading">
              <div><h2>All tickets <span className="panel-total">{filteredTickets.length}</span></h2><p>Manage requests from one shared queue.</p></div>
              <button className="button button-outline" onClick={openCreateForm} type="button"><FilePlus2 size={16} /> Add ticket</button>
            </div>
            <div className="table-toolbar">
              <div className="search-wrap"><Search size={17} /><input aria-label="Search tickets" placeholder="Search tickets or requesters…" value={search} onChange={(event) => setSearch(event.target.value)} /></div>
              <label className="filter-select"><Filter size={16} /><select aria-label="Filter tickets by status" value={activeStatus} onChange={(event) => setActiveStatus(event.target.value)}>{statusOptions.map((status) => <option key={status}>{status}</option>)}</select></label>
              <button className="icon-button refresh-button" onClick={loadTickets} type="button" aria-label="Refresh tickets" title="Refresh"><RefreshCw size={16} /></button>
            </div>

            {listError && <div className="inline-error" role="alert"><span>{listError}</span><button className="button button-quiet button-small" onClick={loadTickets} type="button">Try again</button></div>}

            <div className="table-scroll">
              <table className="ticket-table">
                <thead><tr><th>Ticket</th><th>Requester</th><th>Category</th><th>Priority</th><th>Status</th><th>Created</th><th><span className="sr-only">Actions</span></th></tr></thead>
                <tbody>
                  {ticketsLoading && <tr><td className="table-state" colSpan="7"><span className="loading-spinner loading-spinner-small" /> Loading tickets…</td></tr>}
                  {!ticketsLoading && filteredTickets.map((ticket) => (
                    <tr key={ticket.id}>
                      <td><div className="ticket-subject-cell"><span className="ticket-id">#{ticket.id.slice(0, 6).toUpperCase()}</span><strong>{ticket.subject}</strong></div></td>
                      <td><div className="requester-cell"><strong>{ticket.requester_name}</strong><span>{ticket.requester_email}</span></div></td>
                      <td><span className="category-label">{ticket.category}</span></td>
                      <td><PriorityPill priority={ticket.priority} /></td>
                      <td><StatusPill status={ticket.status} /></td>
                      <td><span className="date-cell"><Clock3 size={14} />{displayDate(ticket.created_at)}</span></td>
                      <td><div className="row-actions"><button className="icon-button" onClick={() => openEditForm(ticket)} disabled={actionBusy} type="button" aria-label={`Edit ${ticket.subject}`} title="Edit ticket"><Pencil size={15} /></button><button className="icon-button delete-button" onClick={() => deleteTicket(ticket)} disabled={actionBusy} type="button" aria-label={`Delete ${ticket.subject}`} title="Delete ticket"><Trash2 size={15} /></button></div></td>
                    </tr>
                  ))}
                  {!ticketsLoading && filteredTickets.length === 0 && (
                    <tr><td className="table-state empty-state" colSpan="7"><span className="empty-icon"><TicketCheck size={24} /></span><strong>{tickets.length ? 'No matching tickets' : 'Your queue is clear'}</strong><span>{tickets.length ? 'Try another search or status filter.' : 'Create the first ticket to get the team moving.'}</span>{!tickets.length && <button className="button button-primary button-small" onClick={openCreateForm} type="button"><Plus size={15} /> Create first ticket</button>}</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="panel-footer"><span>Showing {filteredTickets.length} of {tickets.length} tickets</span></div>
          </section>

          <footer className="page-footer"><span>Ticket Desk <span>·</span> Your support, in good hands.</span><span>Built for a better queue.</span></footer>
        </div>
      </main>

      {formOpen && <TicketForm key={editingTicket?.id || 'new-ticket'} ticket={editingTicket} onClose={() => { setFormOpen(false); setEditingTicket(null) }} onSave={saveTicket} />}
      {toast && <div className="toast-message" role="status"><CheckCheck size={17} />{toast}</div>}
    </div>
  )
}

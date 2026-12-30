import { useState } from 'react'
import { X } from 'lucide-react'

const categories = ['General', 'Technical', 'Billing', 'Other']
const priorities = ['Low', 'Medium', 'High']
const statuses = ['Open', 'In Progress', 'Resolved']

const blankTicket = {
  subject: '',
  requester_name: '',
  requester_email: '',
  category: 'General',
  priority: 'Medium',
  status: 'Open',
  description: '',
}

export default function TicketForm({ ticket, onClose, onSave }) {
  const [values, setValues] = useState(ticket ? {
    subject: ticket.subject,
    requester_name: ticket.requester_name,
    requester_email: ticket.requester_email,
    category: ticket.category,
    priority: ticket.priority,
    status: ticket.status,
    description: ticket.description,
  } : blankTicket)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await onSave(values)
    } catch (saveError) {
      setError(saveError.message || 'Could not save this ticket.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="ticket-modal" role="dialog" aria-modal="true" aria-labelledby="ticket-form-title">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">Ticket details</span>
            <h2 id="ticket-form-title">{ticket ? 'Update ticket' : 'Create a ticket'}</h2>
          </div>
          <button className="icon-button modal-close" onClick={onClose} type="button" aria-label="Close form"><X size={19} /></button>
        </div>
        <form className="ticket-form" onSubmit={handleSubmit}>
          <label className="field-label" htmlFor="ticket-subject">Subject <span className="required-mark">*</span></label>
          <input id="ticket-subject" className="text-input" value={values.subject} onChange={(event) => update('subject', event.target.value)} placeholder="What does the team need to help with?" maxLength={140} required />

          <div className="form-grid">
            <div>
              <label className="field-label" htmlFor="requester-name">Requester name <span className="required-mark">*</span></label>
              <input id="requester-name" className="text-input" value={values.requester_name} onChange={(event) => update('requester_name', event.target.value)} placeholder="Full name" maxLength={120} required />
            </div>
            <div>
              <label className="field-label" htmlFor="requester-email">Requester email <span className="required-mark">*</span></label>
              <input id="requester-email" className="text-input" type="email" value={values.requester_email} onChange={(event) => update('requester_email', event.target.value)} placeholder="name@example.com" required />
            </div>
          </div>

          <div className="form-grid form-grid-three">
            <div>
              <label className="field-label" htmlFor="ticket-category">Category</label>
              <select id="ticket-category" className="text-input" value={values.category} onChange={(event) => update('category', event.target.value)}>{categories.map((category) => <option key={category}>{category}</option>)}</select>
            </div>
            <div>
              <label className="field-label" htmlFor="ticket-priority">Priority</label>
              <select id="ticket-priority" className="text-input" value={values.priority} onChange={(event) => update('priority', event.target.value)}>{priorities.map((priority) => <option key={priority}>{priority}</option>)}</select>
            </div>
            <div>
              <label className="field-label" htmlFor="ticket-status">Status</label>
              <select id="ticket-status" className="text-input" value={values.status} onChange={(event) => update('status', event.target.value)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select>
            </div>
          </div>

          <label className="field-label" htmlFor="ticket-description">Description <span className="required-mark">*</span></label>
          <textarea id="ticket-description" className="text-input textarea-input" value={values.description} onChange={(event) => update('description', event.target.value)} placeholder="Add the details the team will need…" rows={5} maxLength={5000} required />

          {error && <div className="error-box" role="alert">{error}</div>}
          <div className="modal-actions">
            <button className="button button-quiet" type="button" onClick={onClose} disabled={busy}>Cancel</button>
            <button className="button button-primary" type="submit" disabled={busy}>{busy ? 'Saving…' : ticket ? 'Save changes' : 'Create ticket'}</button>
          </div>
        </form>
      </section>
    </div>
  )
}

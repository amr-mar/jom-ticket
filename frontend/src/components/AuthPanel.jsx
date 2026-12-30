import { useState } from 'react'
import { LifeBuoy } from 'lucide-react'
import { supabase } from '../lib/supabase.js'

export default function AuthPanel() {
  const [mode, setMode] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setNotice('')
    setError('')

    try {
      if (mode === 'signup') {
        const { data, error: authError } = await supabase.auth.signUp({ email, password })
        if (authError) throw authError
        if (!data.session) {
          setNotice('Account created. Check your email to confirm the address, then log in.')
        }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password })
        if (authError) throw authError
      }
    } catch (authError) {
      setError(authError.message || 'Could not complete sign-in. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  function changeMode() {
    setMode(mode === 'signin' ? 'signup' : 'signin')
    setError('')
    setNotice('')
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="auth-logo"><LifeBuoy size={23} strokeWidth={2.2} /></div>
        <span className="auth-brand-name">Ticket Desk</span>
        <h1 id="auth-title">{mode === 'signin' ? 'Welcome to Ticket Desk' : 'Create an account'}</h1>
        <p className="auth-subtitle">
          {mode === 'signin' ? 'Log in to see your tickets.' : 'Create an account to join the shared ticket board.'}
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="auth-label" htmlFor="auth-email">Email</label>
          <input
            className="auth-input"
            id="auth-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label className="auth-label" htmlFor="auth-password">Password</label>
          <input
            className="auth-input"
            id="auth-password"
            type="password"
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            placeholder="At least 6 characters"
            minLength={6}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          {notice && <div className="notice-box" role="status">{notice}</div>}
          {error && <div className="error-box" role="alert">{error}</div>}

          <button className="button auth-submit" type="submit" disabled={busy}>
            {busy ? 'Please wait…' : mode === 'signin' ? 'Log in' : 'Create account'}
          </button>
        </form>

        <p className="auth-switch">
          {mode === 'signin' ? 'New to Ticket Desk?' : 'Already have an account?'}{' '}
          <button type="button" onClick={changeMode}>
            {mode === 'signin' ? 'Create an account' : 'Log in'}
          </button>
        </p>
      </section>
    </main>
  )
}

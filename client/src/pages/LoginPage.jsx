import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Waves, LogIn, AlertTriangle } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useT } from '../hooks/useT.js'

export default function LoginPage() {
  const { t } = useT()
  const navigate = useNavigate()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login({ email: email.trim(), password })
      navigate('/')
    } catch (err) {
      setError(err.message || 'Login failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem', background: 'var(--bg-base)' }}>
      <div className="card" style={{ width: '100%', maxWidth: 420, padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: 'rgba(69,212,131,0.1)', border: '1px solid rgba(69,212,131,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Waves size={18} style={{ color: '#20D9C5' }} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.125rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>Sign in to Salinity Shield AI</h1>
            <p style={{ fontSize: '0.75rem', margin: 0, color: 'var(--text-muted)' }}>Coastal Farmland Protection Advisor</p>
          </div>
        </div>

        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 0.75rem', borderRadius: 8, background: 'rgba(255,85,77,0.1)', border: '1px solid rgba(255,85,77,0.3)', color: '#FF554D', fontSize: '0.8125rem', marginBottom: '1rem' }}>
            <AlertTriangle size={14} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>{t('auth.email', 'Email')}</label>
            <input type="email" required className="form-input" style={{ width: '100%' }} value={email} onChange={e => setEmail(e.target.value)} placeholder="farmer@example.com" />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>{t('auth.password', 'Password')}</label>
            <input type="password" required className="form-input" style={{ width: '100%' }} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary" style={{ justifyContent: 'center', width: '100%' }}>
            <LogIn size={15} /> {submitting ? 'Signing in…' : t('auth.signIn', 'Sign In')}
          </button>
        </form>

        <div style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
          New farmer or agronomist? <Link to="/register" style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>{t('auth.createAccount', 'Create an account')}</Link>
          <div style={{ marginTop: '0.5rem', fontSize: '0.75rem' }}>
            <Link to="/privacy" style={{ color: 'var(--text-muted)', textDecoration: 'underline' }}>Privacy &amp; Data Notice</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

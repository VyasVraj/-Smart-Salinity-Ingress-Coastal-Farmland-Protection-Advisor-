import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Waves, UserPlus, AlertTriangle } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useT } from '../hooks/useT.js'

export default function RegisterPage() {
  const { t } = useT()
  const navigate = useNavigate()
  const { register } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [preferredLanguage, setPreferredLanguage] = useState('en')
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await register({ name: name.trim(), email: email.trim(), password, preferredLanguage, consent })
      navigate('/')
    } catch (err) {
      setError(err.message || 'Registration failed')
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
            <h1 style={{ fontSize: '1.125rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>{t('auth.createAccount', 'Create Account')}</h1>
            <p style={{ fontSize: '0.75rem', margin: 0, color: 'var(--text-muted)' }}>Salinity Shield AI — Gujarat Coastal Pilot</p>
          </div>
        </div>

        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 0.75rem', borderRadius: 8, background: 'rgba(255,85,77,0.1)', border: '1px solid rgba(255,85,77,0.3)', color: '#FF554D', fontSize: '0.8125rem', marginBottom: '1rem' }}>
            <AlertTriangle size={14} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>{t('auth.name', 'Full Name')}</label>
            <input type="text" required minLength={2} className="form-input" style={{ width: '100%' }} value={name} onChange={e => setName(e.target.value)} placeholder="Ramesh Patel" />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>{t('auth.email', 'Email')}</label>
            <input type="email" required className="form-input" style={{ width: '100%' }} value={email} onChange={e => setEmail(e.target.value)} placeholder="farmer@example.com" />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>{t('auth.password', 'Password')} (min 8 chars)</label>
            <input type="password" required minLength={8} className="form-input" style={{ width: '100%' }} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Preferred Advisory Language</label>
            <select className="form-input" style={{ width: '100%' }} value={preferredLanguage} onChange={e => setPreferredLanguage(e.target.value)}>
              <option value="en">English</option>
              <option value="hi">Hindi (हिंदी)</option>
              <option value="gu">Gujarati (ગુજરાતી)</option>
            </select>
          </div>
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
            <input type="checkbox" required checked={consent} onChange={e => setConsent(e.target.checked)} style={{ marginTop: 2 }} />
            <span>
              I agree to the{' '}
              <Link to="/privacy" style={{ color: 'var(--accent-cyan)', textDecoration: 'underline' }}>
                Privacy &amp; Data Notice
              </Link>{' '}
              (farm telemetry, readings, and optional alert phone).
            </span>
          </label>
          <button type="submit" disabled={submitting || !consent} className="btn-primary" style={{ justifyContent: 'center', width: '100%' }}>
            <UserPlus size={15} /> {submitting ? 'Creating account…' : t('auth.createAccount', 'Create Account')}
          </button>
        </form>

        <div style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
          Already registered? <Link to="/login" style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>Sign in</Link>
        </div>
      </div>
    </div>
  )
}

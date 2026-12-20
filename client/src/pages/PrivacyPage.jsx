import { Link } from 'react-router-dom'
import { Shield, ArrowLeft } from 'lucide-react'
import { useT } from '../hooks/useT.js'

export default function PrivacyPage() {
  const { t, lang, setLang } = useT()

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', padding: '2rem 1rem' }}>
      <div className="card" style={{ maxWidth: 760, margin: '0 auto', padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <Shield size={20} style={{ color: 'var(--accent-cyan)' }} />
            <h1 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
              {t('privacy.title', 'Privacy & Data Notice')}
            </h1>
          </div>
          <div style={{ display: 'flex', gap: '0.35rem' }}>
            {[['en', 'EN'], ['hi', 'हिं'], ['gu', 'ગુજ']].map(([code, lbl]) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className="btn-ghost"
                style={{
                  padding: '0.2rem 0.5rem', fontSize: '0.7rem',
                  color: lang === code ? 'var(--accent-green-primary)' : 'var(--text-muted)',
                }}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div style={{
          padding: '0.65rem 0.85rem', borderRadius: 8, marginBottom: '1.25rem',
          background: 'rgba(245,185,66,0.1)', border: '1px solid rgba(245,185,66,0.3)',
          color: '#F5B942', fontSize: '0.8rem', fontWeight: 600,
        }}>
          {t('privacy.draftBanner', 'Draft Notice — Pending formal legal review before public pilot launch.')}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
          <section>
            <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
              {t('privacy.collectedTitle', '1. Data We Collect')}
            </h2>
            <p>{t('privacy.collectedBody', 'Account profile (name, email, preferred language, optional phone number for SMS/WhatsApp alerts), farm profile (district, GPS coordinates, crop, soil texture), soil/groundwater sensor & manual readings, and AI Farm Advisor chat history.')}</p>
          </section>

          <section>
            <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
              {t('privacy.purposeTitle', '2. Purpose of Processing')}
            </h2>
            <p>{t('privacy.purposeBody', 'To compute deterministic salinity risk scores, deliver localized agricultural advisories, send opted-in salinity alerts, and support farmer-approved irrigation/drainage actions.')}</p>
          </section>

          <section>
            <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
              {t('privacy.retentionTitle', '3. Data Retention')}
            </h2>
            <p>{t('privacy.retentionBody', 'AI chat messages are retained for 365 days and notification logs for 180 days by default, after which automated retention cleanup removes expired records.')}</p>
          </section>

          <section>
            <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
              {t('privacy.thirdPartyTitle', '4. Third-Party Services')}
            </h2>
            <p>{t('privacy.thirdPartyBody', 'Local AI inference runs on self-hosted Ollama (no external LLM cloud transmission). If SMS/WhatsApp alerts are enabled, Twilio receives your phone number and alert message. Open-Meteo receives farm coordinates only when weather pre-emption is queried.')}</p>
          </section>

          <section>
            <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
              {t('privacy.rightsTitle', '5. Your Rights')}
            </h2>
            <p>{t('privacy.rightsBody', 'You can download a full JSON copy of your profile, farms, readings, and chat history ("Download my data") or permanently delete/anonymize your account ("Delete my account") from your account settings.')}</p>
          </section>
        </div>

        <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', fontSize: '0.8125rem' }}>
          <Link to="/register" style={{ color: 'var(--accent-cyan)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <ArrowLeft size={13} /> {t('auth.createAccount', 'Create Account')}
          </Link>
          <Link to="/login" style={{ color: 'var(--accent-cyan)' }}>{t('auth.signIn', 'Sign In')}</Link>
          <Link to="/" style={{ color: 'var(--text-muted)' }}>{t('nav.dashboard', 'Dashboard')}</Link>
        </div>
      </div>
    </div>
  )
}

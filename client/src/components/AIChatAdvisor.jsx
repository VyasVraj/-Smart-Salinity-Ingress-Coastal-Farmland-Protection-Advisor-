import { useState, useRef, useEffect } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Send, Bot, User, RotateCcw, Mic, MicOff, Volume2 } from 'lucide-react'
import { api } from '../lib/api.js'

const LANG_CONFIG = {
  en: {
    label: 'English',
    placeholder: 'Ask about your farm...',
    suggested: [
      'Can I continue growing my current crop?',
      'Why is my farm at high risk?',
      'What should I do first?',
      'Which crop is suitable for current conditions?',
    ],
    suggestedLabel: 'Suggested questions:',
    welcome: (farmName) => `Hello! I'm **Salinity Shield AI**, your agricultural advisor for ${farmName || 'your farm'}.\n\nAsk me anything about your farm's salinity conditions, crop choices, irrigation, or land management.`,
  },
  hi: {
    label: 'हिंदी',
    placeholder: 'अपने खेत के बारे में पूछें...',
    suggested: [
      'क्या मैं अपनी मौजूदा फसल उगाना जारी रख सकता हूँ?',
      'मेरा खेत उच्च जोखिम में क्यों है?',
      'मुझे पहले क्या करना चाहिए?',
      'मौजूदा हालात में कौन सी फसल उपयुक्त है?',
    ],
    suggestedLabel: 'सुझाए गए प्रश्न:',
    welcome: (farmName) => `नमस्ते! मैं **Salinity Shield AI** हूँ, ${farmName || 'आपके खेत'} के लिए आपका कृषि सलाहकार।\n\nखेत की लवणता, फसल चयन, सिंचाई या भूमि प्रबंधन के बारे में कुछ भी पूछें।`,
  },
  gu: {
    label: 'ગુજરાતી',
    placeholder: 'તમારા ખેતર વિશે પૂછો...',
    suggested: [
      'શું હું મારો હાલનો પાક ઉગાડવાનું ચાલુ રાખી શકું?',
      'મારું ખેતર ઉચ્ચ જોખમમાં કેમ છે?',
      'મારે પ્રથમ શું કરવું જોઈએ?',
      'હાલની પરિસ્થિતિ માટે કયો પાક યોગ્ય છે?',
    ],
    suggestedLabel: 'સૂચવેલ પ્રશ્નો:',
    welcome: (farmName) => `નમસ્તે! હું **Salinity Shield AI** છું, ${farmName || 'તમારા ખેતર'} માટે તમારો કૃષિ સલાહકાર.\n\nખેતરની ક્ષારતા, પાક પસંદગી, સિંચાઈ અથવા જમીન વ્યવસ્થાપન વિશે ગમે તે પૂછો।`,
  },
}

function makeWelcomeMessage(lang, farmName) {
  const cfg = LANG_CONFIG[lang] || LANG_CONFIG.en
  return { role: 'assistant', content: cfg.welcome(farmName), isDemo: false }
}

export function AIChatAdvisor({ farmId, farmName, externalQuestion, language: controlledLanguage, onLanguageChange }) {
  const [internalLanguage, setInternalLanguage] = useState(() => {
    try { return localStorage.getItem('salinity-shield-lang') || 'en' } catch { return 'en' }
  })
  const [listening, setListening] = useState(false)
  const SpeechRecognitionAPI = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null
  const speechSynthSupported = typeof window !== 'undefined' && 'speechSynthesis' in window

  const startVoiceInput = () => {
    if (!SpeechRecognitionAPI || listening) return
    const recognition = new SpeechRecognitionAPI()
    recognition.lang = language === 'gu' ? 'gu-IN' : language === 'hi' ? 'hi-IN' : 'en-IN'
    recognition.interimResults = false
    recognition.maxAlternatives = 1
    setListening(true)
    recognition.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript || ''
      if (transcript) setInput(prev => (prev ? `${prev} ${transcript}` : transcript))
    }
    recognition.onerror = () => setListening(false)
    recognition.onend = () => setListening(false)
    recognition.start()
  }

  const speakMessage = (text) => {
    if (!speechSynthSupported || !text) return
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(String(text).replace(/\*\*/g, ''))
    utter.lang = language === 'gu' ? 'gu-IN' : language === 'hi' ? 'hi-IN' : 'en-IN'
    window.speechSynthesis.speak(utter)
  }
  const language = controlledLanguage !== undefined ? controlledLanguage : internalLanguage
  const setLanguage = (newLang) => {
    setInternalLanguage(newLang)
    try {
      localStorage.setItem('salinity-shield-lang', newLang)
      window.dispatchEvent(new CustomEvent('advisory-language-change', { detail: newLang }))
    } catch {}
    onLanguageChange?.(newLang)
  }
  const [messages, setMessages] = useState(() => [makeWelcomeMessage(language, farmName)])
  const [input, setInput] = useState('')
  const [isClearing, setIsClearing] = useState(false)
  const [clearError, setClearError] = useState(null)
  const bottomRef = useRef(null)
  const lastExternalRef = useRef(null)
  const generationRef = useRef(0)
  const abortControllerRef = useRef(null)

  const lang = LANG_CONFIG[language] || LANG_CONFIG.en

  // Load persisted chat history when farm changes
  useEffect(() => {
    if (!farmId) return
    let active = true
    const reqGen = generationRef.current
    setClearError(null)
    api.chat.history(farmId).then((res) => {
      if (!active || reqGen !== generationRef.current) return
      const prior = (res?.messages || []).map(m => ({
        role: m.role,
        content: m.content,
        isDemo: m.isFallback || false,
      }))
      setMessages([makeWelcomeMessage(language, farmName), ...prior])
    }).catch(() => {})
    return () => { active = false }
  }, [farmId])

  // When language changes, update the welcome message (first message only)
  useEffect(() => {
    setMessages(prev => [makeWelcomeMessage(language, farmName), ...prev.slice(1)])
  }, [language, farmName])

  const mutation = useMutation({
    mutationFn: ({ payload, signal }) => api.chat.ask(payload, signal),
    onSuccess: (data, variables) => {
      if (variables.reqGen !== generationRef.current) return
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: data.answer,
        isDemo: data.isDemo,
        sources: Array.isArray(data.sources) ? data.sources : [],
      }])
    },
    onError: (err, variables) => {
      if (err?.name === 'AbortError' || variables?.reqGen !== generationRef.current) return
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Error: ${err.message}`,
        isDemo: false,
        error: true,
      }])
    },
  })

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = (text) => {
    const q = (text || input).trim()
    if (!q || !farmId) return
    setClearError(null)
    abortControllerRef.current?.abort()
    const controller = new AbortController()
    abortControllerRef.current = controller
    const reqGen = generationRef.current
    setMessages(prev => [...prev, { role: 'user', content: q }])
    setInput('')
    mutation.mutate({ payload: { farmId, question: q, language }, signal: controller.signal, reqGen })
  }

  const handleClear = async () => {
    if (isClearing) return
    setClearError(null)

    // Step 1: Stop ongoing requests & invalidate any pending response
    generationRef.current += 1
    abortControllerRef.current?.abort()
    abortControllerRef.current = null
    mutation.reset()

    if (!farmId) {
      setInput('')
      setMessages([makeWelcomeMessage(language, farmName)])
      return
    }

    // Step 2: Clear persistent conversation history on backend before confirming reset
    setIsClearing(true)
    try {
      await api.chat.reset(farmId)
      setInput('')
      setMessages([makeWelcomeMessage(language, farmName)])
    } catch (err) {
      setClearError(err?.message || 'Failed to clear conversation history.')
    } finally {
      setIsClearing(false)
    }
  }

  // BUG-013 fix: listen for sidebar Suggested Questions & CommandBar externalQuestion
  useEffect(() => {
    const handler = (e) => {
      if (e?.detail && farmId) send(e.detail)
    }
    window.addEventListener('advisory-question', handler)
    return () => window.removeEventListener('advisory-question', handler)
  }, [farmId, language])

  useEffect(() => {
    if (externalQuestion && externalQuestion !== lastExternalRef.current && farmId) {
      lastExternalRef.current = externalQuestion
      send(externalQuestion)
    }
  }, [externalQuestion, farmId])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  return (
    <div className="flex flex-col h-[600px]">
      {/* Language selector + New Chat */}
      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', padding: '0.75rem', borderBottom: '1px solid var(--border)' }}>
        <Bot size={16} style={{ color: 'var(--accent-seafoam)' }} />
        <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Advisory Language:</span>
        <div style={{ display: 'flex', gap: '0.25rem', marginLeft: 'auto', alignItems: 'center' }}>
          <button
            type="button"
            title="Start new conversation"
            disabled={isClearing}
            onClick={handleClear}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
              padding: '0.25rem 0.5rem', borderRadius: 4, fontSize: '0.75rem',
              background: 'var(--bg-elevated)', color: 'var(--text-muted)',
              border: '1px solid var(--border)', cursor: isClearing ? 'wait' : 'pointer',
              opacity: isClearing ? 0.6 : 1, marginRight: '0.25rem',
            }}
          >
            <RotateCcw size={12} /> Clear
          </button>
          {Object.entries(LANG_CONFIG).map(([code, cfg]) => (
            <button
              key={code}
              onClick={() => setLanguage(code)}
              style={{
                padding: '0.25rem 0.625rem',
                borderRadius: 4,
                fontSize: '0.75rem',
                fontWeight: 500,
                border: '1px solid transparent',
                cursor: 'pointer',
                transition: 'colors 0.15s',
                background: language === code ? 'var(--accent-seafoam)' : 'var(--bg-elevated)',
                color: language === code ? '#fff' : 'var(--text-muted)',
                borderColor: language === code ? 'var(--accent-seafoam)' : 'var(--border)',
              }}
            >
              {cfg.label}
            </button>
          ))}
        </div>
      </div>

      {/* Clear error banner (if backend reset failed) */}
      {clearError && (
        <div style={{ padding: '0.5rem 0.75rem', background: 'rgba(228,87,86,0.1)', borderBottom: '1px solid rgba(228,87,86,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--risk-high)' }}>
          <span>Could not clear history: {clearError}</span>
          <button type="button" onClick={handleClear} style={{ background: 'none', border: '1px solid currentColor', borderRadius: 4, padding: '2px 8px', color: 'inherit', cursor: 'pointer', fontSize: '0.7rem' }}>
            Retry
          </button>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div style={{
              flexShrink: 0, width: 28, height: 28, borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: msg.role === 'user' ? 'var(--accent-blue)' : 'var(--bg-elevated)',
            }}>
              {msg.role === 'user'
                ? <User size={14} style={{ color: '#ffffff' }} />
                : <Bot size={14} style={{ color: 'var(--accent-seafoam)' }} />}
            </div>
            <div className={`max-w-[80%] ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
              <div style={{
                borderRadius: 16,
                padding: '0.625rem 1rem',
                fontSize: '0.875rem',
                lineHeight: 1.6,
                ...(msg.role === 'user'
                  ? { background: 'var(--accent-blue)', color: '#ffffff', borderTopRightRadius: 4 }
                  : msg.error
                  ? { background: 'rgba(228,87,86,0.1)', color: 'var(--risk-high)', border: '1px solid rgba(228,87,86,0.3)', borderTopLeftRadius: 4 }
                  : { background: 'var(--bg-elevated)', color: 'var(--text-secondary)', borderTopLeftRadius: 4 }),
              }}>
                {msg.content.split('\n').map((line, j) => (
                  <span key={j}>
                    {line.replace(/\*\*(.*?)\*\*/g, '$1')}
                    {j < msg.content.split('\n').length - 1 && <br />}
                  </span>
                ))}
              </div>
              {msg.role === 'assistant' && Array.isArray(msg.sources) && msg.sources.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 2 }}>
                  {msg.sources.map((src) => (
                    <span
                      key={src.id}
                      title={`${src.title} — ${src.standard}`}
                      style={{
                        fontSize: '0.68rem',
                        padding: '2px 8px',
                        borderRadius: 999,
                        background: 'rgba(16,185,129,0.08)',
                        border: '1px solid rgba(16,185,129,0.22)',
                        color: 'var(--accent-seafoam)',
                      }}
                    >
                      {src.id} · {src.standard}
                    </span>
                  ))}
                </div>
              )}
              {msg.role === 'assistant' && speechSynthSupported && (
                <button
                  type="button"
                  onClick={() => speakMessage(msg.content)}
                  title="Listen"
                  style={{
                    alignSelf: 'flex-start',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: '0.7rem',
                    color: 'var(--text-muted)',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    paddingLeft: 4,
                  }}
                >
                  <Volume2 size={12} /> Listen
                </button>
              )}
              {msg.isDemo && (
                <span style={{ fontSize: '0.75rem', color: 'var(--risk-medium)', opacity: 0.7, paddingLeft: 4 }}>⚠ Fallback mode — verify local AI provider (Ollama)</span>
              )}
            </div>
          </div>
        ))}

        {mutation.isPending && (
          <div className="flex gap-3">
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bot size={14} style={{ color: 'var(--accent-seafoam)' }} />
            </div>
            <div style={{ background: 'var(--bg-elevated)', borderRadius: 16, borderTopLeftRadius: 4, padding: '0.75rem 1rem' }}>
              <div className="flex gap-1">
                <div className="w-2 h-2 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Suggested questions — shown in the selected language */}
      {messages.length <= 2 && (
        <div style={{ padding: '0 1rem 0.75rem' }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{lang.suggestedLabel}</p>
          <div className="flex flex-wrap gap-2">
            {lang.suggested.map((q, i) => (
              <button
                key={i}
                onClick={() => send(q)}
                style={{
                  fontSize: '0.75rem',
                  background: 'var(--bg-elevated)',
                  color: 'var(--text-muted)',
                  padding: '0.375rem 0.75rem',
                  borderRadius: 999,
                  border: '1px solid var(--border)',
                  cursor: 'pointer',
                  transition: 'background 0.15s',
                }}
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div style={{ padding: '1rem', borderTop: '1px solid var(--border)', display: 'flex', gap: '0.75rem' }}>
        <input
          style={{
            flex: 1,
            background: 'var(--input-bg)',
            border: '1px solid var(--input-border)',
            borderRadius: 12,
            padding: '0.625rem 1rem',
            fontSize: '0.875rem',
            color: 'var(--text-primary)',
            outline: 'none',
            transition: 'border-color 0.15s',
          }}
          placeholder={lang.placeholder}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={mutation.isPending || !farmId}
        />
        {SpeechRecognitionAPI && (
          <button
            type="button"
            onClick={startVoiceInput}
            disabled={mutation.isPending || !farmId}
            title={listening ? 'Listening...' : 'Voice Input'}
            style={{
              background: listening ? 'rgba(255,85,77,0.18)' : 'var(--bg-elevated)',
              color: listening ? '#FF554D' : 'var(--text-secondary)',
              border: '1px solid var(--border)',
              borderRadius: 12,
              padding: '0.625rem 0.75rem',
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            {listening ? <MicOff size={16} /> : <Mic size={16} />}
          </button>
        )}
        <button
          onClick={() => send()}
          disabled={!input.trim() || mutation.isPending || !farmId}
          style={{
            background: 'var(--accent-blue)',
            color: '#ffffff',
            border: 'none',
            borderRadius: 12,
            padding: '0.625rem 0.75rem',
            cursor: 'pointer',
            opacity: (!input.trim() || mutation.isPending || !farmId) ? 0.4 : 1,
            transition: 'opacity 0.15s',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  )
}

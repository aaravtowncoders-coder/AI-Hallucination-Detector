import { Search, Scissors, Globe, Brain, BarChart2, Shield } from 'lucide-react'
import { useScrollAnimation } from '../hooks/useScrollAnimation'

const steps = [
  {
    Icon: Search,
    n: '01',
    title: 'Paste AI Text',
    desc: 'Copy any response from ChatGPT, Claude, Gemini, or any AI tool and paste it into TruthLens. The system accepts up to 5,000 characters.',
    detail: 'Input → FastAPI /analyze endpoint',
    color: 'var(--gold)',
  },
  {
    Icon: Scissors,
    n: '02',
    title: 'Extract Claims',
    desc: 'LLaMA 3 (via Groq) reads the full text and isolates every verifiable factual statement — dates, numbers, names, events — as atomic claims.',
    detail: 'Groq API → LLaMA 3 70B → JSON array',
    color: 'var(--teal)',
  },
  {
    Icon: Globe,
    n: '03',
    title: 'Search Evidence',
    desc: 'For each extracted claim, TruthLens fires a DuckDuckGo search query and collects the top 3 results: URL, title, and text snippet.',
    detail: 'duckduckgo-search → 3 sources per claim',
    color: 'var(--gold)',
  },
  {
    Icon: Brain,
    n: '04',
    title: 'LLM Judge',
    desc: 'A second LLM call presents each claim alongside its evidence and asks the model to rule: TRUE, FALSE, UNCERTAIN, or UNVERIFIABLE — with a confidence score.',
    detail: 'Groq API → verdict + confidence JSON',
    color: 'var(--teal)',
  },
  {
    Icon: BarChart2,
    n: '05',
    title: 'Score & Report',
    desc: 'Each verdict contributes to an overall truthfulness score (0–100). The results are saved to SQLite and returned as a structured JSON report.',
    detail: 'Scorer → SQLite → JSON response',
    color: 'var(--gold)',
  },
  {
    Icon: Shield,
    n: '06',
    title: 'You Get the Truth',
    desc: 'A clean, color-coded report shows every claim with its verdict, confidence %, and source evidence. Know exactly what\'s accurate before trusting it.',
    detail: 'React UI → results page',
    color: 'var(--teal)',
  },
]

const stack = [
  { name: 'Python / FastAPI',       role: 'Backend & API routes' },
  { name: 'Groq API (LLaMA 3 70B)', role: 'Claim extraction + LLM judge' },
  { name: 'DuckDuckGo Search',      role: 'Free live web evidence' },
  { name: 'SQLite',                  role: 'Local history database' },
  { name: 'React + Vite',            role: 'Frontend UI' },
  { name: 'Tailwind CSS',            role: 'Styling' },
  { name: 'Recharts',                role: 'Data visualization' },
]

export default function HowItWorks() {
  useScrollAnimation()

  return (
    <div style={{ minHeight: '100vh', paddingTop: 90 }}>
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '60px 5%' }}>

        {/* Header */}
        <div className="scroll-fade" style={{ marginBottom: 80 }}>
          <p style={{
            fontFamily: 'var(--font-m)',
            fontSize: '0.72rem',
            letterSpacing: '0.2em',
            color: 'var(--gold)',
            textTransform: 'uppercase',
            marginBottom: 12,
          }}>
            Under the Hood
          </p>
          <h1 style={{
            fontFamily: 'var(--font-d)',
            fontWeight: 800,
            fontSize: 'clamp(2rem, 5vw, 3.2rem)',
            letterSpacing: '-0.02em',
            marginBottom: 20,
            lineHeight: 1.1,
          }}>
            How TruthLens works.
          </h1>
          <p style={{
            fontFamily: 'var(--font-m)',
            fontSize: '0.95rem',
            color: 'var(--text-mid)',
            maxWidth: 540,
            lineHeight: 1.75,
          }}>
            A five-step LLM pipeline that extracts, searches, judges, and scores
            every factual claim in an AI response — automatically.
          </p>
        </div>

        {/* Steps */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginBottom: 100 }}>
          {steps.map(({ Icon, n, title, desc, detail, color }, i) => (
            <div
              key={i}
              className={`scroll-fade${i % 2 === 0 ? '' : '-right'} delay-${(i % 3) + 1}`}
              style={{
                display: 'flex',
                gap: 28,
                padding: '32px 28px',
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 14,
                alignItems: 'flex-start',
                transition: 'border-color 0.25s, background 0.25s',
                cursor: 'default',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = `${color}40`
                e.currentTarget.style.background = 'var(--surface2)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border)'
                e.currentTarget.style.background = 'var(--surface)'
              }}
            >
              {/* Icon block */}
              <div style={{
                width: 52, height: 52, flexShrink: 0,
                background: `${color}18`,
                border: `1px solid ${color}40`,
                borderRadius: 12,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Icon size={22} color={color} />
              </div>

              {/* Content */}
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                  <span style={{
                    fontFamily: 'var(--font-m)',
                    fontSize: '0.7rem',
                    color: color,
                    fontWeight: 600,
                    letterSpacing: '0.1em',
                  }}>
                    STEP {n}
                  </span>
                  <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
                </div>

                <h2 style={{
                  fontFamily: 'var(--font-d)',
                  fontWeight: 700,
                  fontSize: '1.25rem',
                  marginBottom: 10,
                  letterSpacing: '-0.01em',
                }}>
                  {title}
                </h2>
                <p style={{
                  fontFamily: 'var(--font-m)',
                  fontSize: '0.86rem',
                  color: 'var(--text-mid)',
                  lineHeight: 1.75,
                  marginBottom: 14,
                }}>
                  {desc}
                </p>

                {/* Tech label */}
                <span style={{
                  display: 'inline-flex',
                  padding: '4px 12px',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid var(--border)',
                  borderRadius: 999,
                  fontFamily: 'var(--font-m)',
                  fontSize: '0.7rem',
                  color: 'var(--text-dim)',
                  letterSpacing: '0.06em',
                }}>
                  {detail}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Stack table */}
        <div className="scroll-fade" style={{ marginBottom: 20 }}>
          <h2 style={{
            fontFamily: 'var(--font-d)',
            fontWeight: 700,
            fontSize: '1.5rem',
            marginBottom: 32,
            letterSpacing: '-0.01em',
          }}>
            Tech Stack
          </h2>
          <div style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 14,
            overflow: 'hidden',
          }}>
            {stack.map(({ name, role }, i) => (
              <div
                key={i}
                className={`scroll-fade delay-${(i % 4) + 1}`}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '16px 24px',
                  borderBottom: i < stack.length - 1 ? '1px solid var(--border)' : 'none',
                  gap: 20,
                  flexWrap: 'wrap',
                }}
              >
                <span style={{
                  fontFamily: 'var(--font-m)',
                  fontSize: '0.88rem',
                  color: 'var(--gold)',
                  fontWeight: 500,
                }}>
                  {name}
                </span>
                <span style={{
                  fontFamily: 'var(--font-m)',
                  fontSize: '0.8rem',
                  color: 'var(--text-dim)',
                }}>
                  {role}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}

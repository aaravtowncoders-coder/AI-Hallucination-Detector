import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, Zap, Shield, Globe, Database, BarChart2,
  ArrowDown, ChevronRight,
} from 'lucide-react'
import { useScrollAnimation, useParallax, useOnVisible } from '../hooks/useScrollAnimation'
import { analyze } from '../utils/api'
import LoadingOverlay from '../components/LoadingOverlay'

/* ── Animated counter ── */
function Counter({ to, duration = 2000, suffix = '' }) {
  const [val, setVal] = useState(0)
  const ref = useRef(null)
  const start = useCallback(() => {
    const t0 = performance.now()
    const tick = (now) => {
      const p = Math.min((now - t0) / duration, 1)
      const e = 1 - Math.pow(1 - p, 3)
      setVal(Math.round(to * e))
      if (p < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [to, duration])
  const targetRef = useOnVisible(start, 0.5)
  return <span ref={targetRef}>{val.toLocaleString()}{suffix}</span>
}

/* ── Floating orbs background ── */
function OrbField() {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      <div className="orb" style={{
        width: 500, height: 500,
        top: '5%', left: '-10%',
        background: 'radial-gradient(circle, rgba(240,165,0,0.12) 0%, transparent 70%)',
        animationDuration: '18s',
      }} />
      <div className="orb" style={{
        width: 400, height: 400,
        bottom: '10%', right: '-8%',
        background: 'radial-gradient(circle, rgba(0,212,177,0.10) 0%, transparent 70%)',
        animationDuration: '22s',
        animationDelay: '-8s',
      }} />
      <div className="orb" style={{
        width: 300, height: 300,
        top: '50%', left: '60%',
        background: 'radial-gradient(circle, rgba(240,165,0,0.07) 0%, transparent 70%)',
        animationDuration: '16s',
        animationDelay: '-4s',
      }} />
    </div>
  )
}

/* ── Scroll indicator ── */
function ScrollIndicator() {
  return (
    <div style={{
      position: 'absolute', bottom: 40, left: '50%',
      transform: 'translateX(-50%)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
      animation: 'floatY 2s ease-in-out infinite',
      opacity: 0.6,
    }}>
      <span style={{
        fontFamily: 'var(--font-m)',
        fontSize: '0.65rem',
        letterSpacing: '0.15em',
        color: 'var(--text-dim)',
        textTransform: 'uppercase',
      }}>Scroll</span>
      <ArrowDown size={14} color="var(--gold)" />
    </div>
  )
}

const FEATURES = [
  { Icon: Search,    title: 'Claim Extraction',    desc: 'Isolates every verifiable factual statement from the AI\'s response automatically.' },
  { Icon: Globe,     title: 'Live Web Search',     desc: 'Each claim is cross-referenced against real-time web data via DuckDuckGo.' },
  { Icon: Zap,       title: 'LLM-as-Judge',        desc: 'A second AI evaluates evidence neutrally and assigns a confidence score per claim.' },
  { Icon: BarChart2, title: 'Confidence Scoring',  desc: 'Every claim gets a 0-100% confidence rating with color-coded verdicts.' },
  { Icon: Database,  title: 'History Saved',       desc: 'All analyses stored locally so you can review and compare over time.' },
  { Icon: Shield,    title: 'Always Improving',    desc: 'Fine-tune with your own data in Phase 3 to replace the cloud LLM entirely.' },
]

const STEPS = [
  { n: '01', label: 'Paste AI Text',       desc: 'Copy any AI response into TruthLens' },
  { n: '02', label: 'Extract Claims',      desc: 'LLaMA 3 isolates atomic facts' },
  { n: '03', label: 'Search Evidence',     desc: 'DuckDuckGo queries per claim' },
  { n: '04', label: 'Verify & Judge',      desc: 'LLM evaluates each source' },
  { n: '05', label: 'Get Your Report',     desc: 'Full truth score + breakdown' },
]

const STATS = [
  { to: 18, suffix: 'M+', label: 'AI responses sent daily' },
  { to: 23, suffix: '%',  label: 'contain factual errors' },
  { to: 92, suffix: '%',  label: 'users trust AI blindly' },
]

export default function Home() {
  const [text, setText]     = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState('')
  const navigate            = useNavigate()

  useScrollAnimation()
  useParallax()

  const handleAnalyze = async () => {
    if (text.trim().length < 20) {
      setError('Please paste a longer AI response (at least 20 characters).')
      return
    }
    setError('')
    setLoading(true)
    try {
      const result = await analyze(text)
      localStorage.setItem(`tl_result_${result.id}`, JSON.stringify(result))
      navigate(`/results/${result.id}`)
    } catch (err) {
      console.error(err)
      setError('Backend not connected yet. Run your FastAPI server at localhost:8000.')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleAnalyze()
  }

  return (
    <>
      <LoadingOverlay visible={loading} />

      {/* ═══════════════════════════════
          SECTION 1 — HERO
      ═══════════════════════════════ */}
      <section
        className="section grid-bg"
        style={{
          flexDirection: 'column',
          justifyContent: 'center',
          textAlign: 'center',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <OrbField />
        <div className="scan-overlay" />

        <div style={{ position: 'relative', zIndex: 2, maxWidth: 860, margin: '0 auto' }}>
          {/* Badge */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '6px 18px',
            borderRadius: 999,
            border: '1px solid rgba(240,165,0,0.3)',
            background: 'var(--gold-dim)',
            marginBottom: 40,
          }}>
            <span style={{
              width: 6, height: 6, borderRadius: '50%',
              background: 'var(--green)',
              animation: 'blink 1.5s ease infinite',
              display: 'inline-block',
            }} />
            <span style={{
              fontFamily: 'var(--font-m)',
              fontSize: '0.72rem',
              color: 'var(--gold)',
              letterSpacing: '0.1em',
            }}>
              AI HALLUCINATION DETECTOR — LIVE
            </span>
          </div>

          {/* Headline */}
          <h1
            className="glitch"
            data-text="DON'T TRUST."
            style={{
              fontFamily: 'var(--font-d)',
              fontWeight: 800,
              fontSize: 'clamp(3.5rem, 9vw, 8rem)',
              lineHeight: 1.0,
              letterSpacing: '-0.02em',
              marginBottom: 16,
              color: 'var(--text)',
            }}
          >
            DON'T TRUST.
          </h1>

          <h1 style={{
            fontFamily: 'var(--font-d)',
            fontWeight: 800,
            fontSize: 'clamp(3.5rem, 9vw, 8rem)',
            lineHeight: 1.0,
            letterSpacing: '-0.02em',
            marginBottom: 40,
          }}
            className="shimmer-text"
          >
            VERIFY.
          </h1>

          <p style={{
            fontFamily: 'var(--font-m)',
            fontSize: 'clamp(0.9rem, 2vw, 1.1rem)',
            color: 'var(--text-mid)',
            maxWidth: 560,
            margin: '0 auto 56px',
            lineHeight: 1.8,
          }}>
            Paste any AI-generated text. TruthLens extracts every factual claim,
            searches live web evidence, and tells you what's true, false, or uncertain —
            in seconds.
          </p>

          {/* CTAs */}
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="#analyze">
              <button className="btn-primary" style={{ fontSize: '1rem', padding: '16px 36px' }}>
                <Search size={18} />
                Start Analyzing
              </button>
            </a>
            <a href="#how">
              <button className="btn-ghost">
                How it works
                <ChevronRight size={14} />
              </button>
            </a>
          </div>
        </div>

        <ScrollIndicator />
      </section>

      {/* ═══════════════════════════════
          SECTION 2 — STATS
      ═══════════════════════════════ */}
      <section style={{
        padding: '100px 5%',
        borderTop: '1px solid var(--border)',
        borderBottom: '1px solid var(--border)',
        background: 'var(--bg2)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <p
            className="scroll-fade"
            style={{
              textAlign: 'center',
              fontFamily: 'var(--font-m)',
              fontSize: '0.75rem',
              letterSpacing: '0.2em',
              color: 'var(--gold)',
              textTransform: 'uppercase',
              marginBottom: 60,
            }}
          >
            The Problem With AI
          </p>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 2,
          }}>
            {STATS.map(({ to, suffix, label }, i) => (
              <div
                key={i}
                className={`scroll-fade delay-${i + 1}`}
                style={{
                  padding: '48px 36px',
                  borderRadius: 16,
                  background: i === 1 ? 'rgba(239,68,68,0.07)' : 'var(--surface)',
                  border: `1px solid ${i === 1 ? 'rgba(239,68,68,0.15)' : 'var(--border)'}`,
                  textAlign: 'center',
                }}
              >
                <div style={{
                  fontFamily: 'var(--font-d)',
                  fontWeight: 800,
                  fontSize: 'clamp(3rem, 6vw, 4.5rem)',
                  color: i === 1 ? 'var(--red)' : 'var(--gold)',
                  lineHeight: 1,
                  marginBottom: 16,
                  textShadow: `0 0 40px ${i === 1 ? 'rgba(239,68,68,0.3)' : 'var(--gold-glow)'}`,
                }}>
                  <Counter to={to} suffix={suffix} />
                </div>
                <p style={{
                  fontFamily: 'var(--font-m)',
                  fontSize: '0.85rem',
                  color: 'var(--text-mid)',
                  lineHeight: 1.6,
                }}>
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════
          SECTION 3 — ANALYZE INPUT
      ═══════════════════════════════ */}
      <section
        id="analyze"
        className="section"
        style={{
          flexDirection: 'column',
          alignItems: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <OrbField />
        <div style={{
          position: 'relative', zIndex: 2,
          width: '100%', maxWidth: 780,
          margin: '0 auto',
        }}>
          {/* Section label */}
          <p
            className="scroll-fade"
            style={{
              fontFamily: 'var(--font-m)',
              fontSize: '0.72rem',
              letterSpacing: '0.2em',
              color: 'var(--gold)',
              textTransform: 'uppercase',
              marginBottom: 16,
            }}
          >
            ↳ Start Here
          </p>

          <h2
            className="scroll-fade delay-1"
            style={{
              fontFamily: 'var(--font-d)',
              fontWeight: 800,
              fontSize: 'clamp(2rem, 5vw, 3.2rem)',
              marginBottom: 48,
              lineHeight: 1.1,
              letterSpacing: '-0.02em',
            }}
          >
            Paste any AI response.<br />
            <span style={{ color: 'var(--gold)' }}>We'll fact-check it.</span>
          </h2>

          {/* Input card */}
          <div
            className="glass scroll-scale delay-2"
            style={{ padding: '32px', position: 'relative', overflow: 'hidden' }}
          >
            {/* Corner accent */}
            <div style={{
              position: 'absolute', top: 0, left: 0,
              width: 3, height: 60,
              background: 'var(--gold)',
              borderRadius: '0 0 2px 0',
            }} />

            <div style={{
              display: 'flex', justifyContent: 'space-between',
              alignItems: 'center', marginBottom: 16,
            }}>
              <span style={{
                fontFamily: 'var(--font-m)',
                fontSize: '0.72rem',
                color: 'var(--text-dim)',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
              }}>
                AI Response Input
              </span>
              <span style={{
                fontFamily: 'var(--font-m)',
                fontSize: '0.72rem',
                color: text.length > 4500 ? 'var(--red)' : 'var(--text-dim)',
              }}>
                {text.length} / 5000 chars
              </span>
            </div>

            <textarea
              className="truth-textarea"
              placeholder={`Paste an AI-generated response here...\n\nExample: "The Eiffel Tower was built in 1887 and stands 350 meters tall. It was designed by Gustave Eiffel and is located in Berlin..."`}
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, 5000))}
              onKeyDown={handleKeyDown}
            />

            {error && (
              <p style={{
                marginTop: 12,
                color: 'var(--red)',
                fontFamily: 'var(--font-m)',
                fontSize: '0.8rem',
              }}>
                ⚠ {error}
              </p>
            )}

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 20,
              flexWrap: 'wrap',
              gap: 12,
            }}>
              <p style={{
                fontFamily: 'var(--font-m)',
                fontSize: '0.72rem',
                color: 'var(--text-dim)',
              }}>
                Tip: Press Ctrl+Enter to analyze
              </p>
              <button
                className="btn-primary"
                onClick={handleAnalyze}
                disabled={loading || text.trim().length < 20}
              >
                <Search size={16} />
                Analyze Now
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════
          SECTION 4 — HOW IT WORKS
      ═══════════════════════════════ */}
      <section
        id="how"
        style={{
          padding: '120px 5%',
          background: 'var(--bg2)',
          borderTop: '1px solid var(--border)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div className="scroll-fade" style={{ marginBottom: 80 }}>
            <p style={{
              fontFamily: 'var(--font-m)',
              fontSize: '0.72rem',
              letterSpacing: '0.2em',
              color: 'var(--gold)',
              textTransform: 'uppercase',
              marginBottom: 16,
            }}>
              The Pipeline
            </p>
            <h2 style={{
              fontFamily: 'var(--font-d)',
              fontWeight: 800,
              fontSize: 'clamp(2rem, 4vw, 3rem)',
              letterSpacing: '-0.02em',
            }}>
              Five steps to the truth.
            </h2>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: 2,
            position: 'relative',
          }}>
            {STEPS.map(({ n, label, desc }, i) => (
              <div
                key={i}
                className={`scroll-fade delay-${i + 1}`}
                style={{
                  padding: '32px 24px',
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 12,
                  position: 'relative',
                  overflow: 'hidden',
                  transition: 'border-color 0.2s',
                  cursor: 'default',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(240,165,0,0.3)'
                  e.currentTarget.querySelector('.step-num').style.color = 'var(--gold)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border)'
                  e.currentTarget.querySelector('.step-num').style.color = 'rgba(240,165,0,0.2)'
                }}
              >
                {/* Big background number */}
                <div
                  className="step-num"
                  style={{
                    position: 'absolute', top: -10, right: 16,
                    fontFamily: 'var(--font-d)',
                    fontWeight: 800,
                    fontSize: '5rem',
                    lineHeight: 1,
                    color: 'rgba(240,165,0,0.2)',
                    transition: 'color 0.3s',
                    pointerEvents: 'none',
                    userSelect: 'none',
                  }}
                >
                  {n}
                </div>

                <div style={{
                  width: 36, height: 36,
                  background: 'var(--gold-dim)',
                  border: '1px solid rgba(240,165,0,0.2)',
                  borderRadius: 8,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: 20,
                }}>
                  <span style={{
                    fontFamily: 'var(--font-d)',
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    color: 'var(--gold)',
                  }}>
                    {n}
                  </span>
                </div>

                <h3 style={{
                  fontFamily: 'var(--font-d)',
                  fontWeight: 700,
                  fontSize: '1rem',
                  marginBottom: 10,
                  letterSpacing: '0.02em',
                }}>
                  {label}
                </h3>
                <p style={{
                  fontFamily: 'var(--font-m)',
                  fontSize: '0.8rem',
                  color: 'var(--text-dim)',
                  lineHeight: 1.65,
                }}>
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════
          SECTION 5 — FEATURES
      ═══════════════════════════════ */}
      <section style={{ padding: '120px 5%', position: 'relative', overflow: 'hidden' }}>
        <OrbField />
        <div style={{ maxWidth: 1200, margin: '0 auto', position: 'relative', zIndex: 2 }}>
          <div className="scroll-fade" style={{ textAlign: 'center', marginBottom: 80 }}>
            <p style={{
              fontFamily: 'var(--font-m)',
              fontSize: '0.72rem',
              letterSpacing: '0.2em',
              color: 'var(--teal)',
              textTransform: 'uppercase',
              marginBottom: 16,
            }}>
              What's Inside
            </p>
            <h2 style={{
              fontFamily: 'var(--font-d)',
              fontWeight: 800,
              fontSize: 'clamp(2rem, 4vw, 3rem)',
              letterSpacing: '-0.02em',
            }}>
              Built for real detection.
            </h2>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 16,
          }}>
            {FEATURES.map(({ Icon, title, desc }, i) => (
              <div
                key={i}
                className={`glass scroll-fade delay-${(i % 3) + 1}`}
                style={{
                  padding: '28px 24px',
                  display: 'flex', gap: 18,
                  alignItems: 'flex-start',
                  cursor: 'default',
                }}
              >
                <div style={{
                  width: 44, height: 44, flexShrink: 0,
                  background: 'var(--gold-dim)',
                  border: '1px solid rgba(240,165,0,0.2)',
                  borderRadius: 10,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Icon size={20} color="var(--gold)" />
                </div>
                <div>
                  <h3 style={{
                    fontFamily: 'var(--font-d)',
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    marginBottom: 8,
                    letterSpacing: '0.02em',
                  }}>
                    {title}
                  </h3>
                  <p style={{
                    fontFamily: 'var(--font-m)',
                    fontSize: '0.8rem',
                    color: 'var(--text-dim)',
                    lineHeight: 1.65,
                  }}>
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════
          SECTION 6 — CTA FOOTER
      ═══════════════════════════════ */}
      <section style={{
        padding: '120px 5%',
        textAlign: 'center',
        borderTop: '1px solid var(--border)',
        background: 'var(--bg2)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute',
          top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 600, height: 600,
          background: 'radial-gradient(circle, rgba(240,165,0,0.06) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 600, margin: '0 auto' }}>
          <h2
            className="scroll-fade"
            style={{
              fontFamily: 'var(--font-d)',
              fontWeight: 800,
              fontSize: 'clamp(2rem, 5vw, 3.5rem)',
              letterSpacing: '-0.02em',
              marginBottom: 20,
              lineHeight: 1.1,
            }}
          >
            Stop trusting AI blindly.
          </h2>
          <p
            className="scroll-fade delay-1"
            style={{
              fontFamily: 'var(--font-m)',
              fontSize: '1rem',
              color: 'var(--text-mid)',
              marginBottom: 48,
              lineHeight: 1.7,
            }}
          >
            Every claim. Every source. Every verdict — instantly.
          </p>
          <div className="scroll-scale delay-2">
            <a href="#analyze">
              <button className="btn-primary" style={{ fontSize: '1.05rem', padding: '18px 48px' }}>
                <Shield size={20} />
                Analyze Now — It's Free
              </button>
            </a>
          </div>
          <p
            className="scroll-fade delay-3"
            style={{
              marginTop: 28,
              fontFamily: 'var(--font-m)',
              fontSize: '0.72rem',
              color: 'var(--text-dim)',
              letterSpacing: '0.08em',
            }}
          >
            No signup. No cost. Powered by LLaMA 3 + DuckDuckGo.
          </p>
        </div>
      </section>
    </>
  )
}

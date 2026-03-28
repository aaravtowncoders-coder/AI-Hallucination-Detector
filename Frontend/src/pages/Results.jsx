import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Copy, Download, Clock, Hash } from 'lucide-react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import { getAnalysis } from '../utils/api'
import TruthGauge from '../components/TruthGauge'
import ClaimCard from '../components/ClaimCard'
import VerdictBadge from '../components/VerdictBadge'
import { useScrollAnimation } from '../hooks/useScrollAnimation'

const COLORS = {
  TRUE: 'var(--green)',
  FALSE: 'var(--red)',
  UNCERTAIN: 'var(--amber)',
  UNVERIFIABLE: '#555',
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const d = payload[0]
  return (
    <div style={{
      background: 'var(--bg2)',
      border: '1px solid var(--border)',
      borderRadius: 8, padding: '10px 14px',
    }}>
      <p style={{ fontFamily: 'var(--font-m)', fontSize: '0.8rem', color: d.payload.color }}>
        {d.name}: {d.value}
      </p>
    </div>
  )
}

export default function Results() {
  const { id }      = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied]   = useState(false)

  useScrollAnimation()

  useEffect(() => {
    // Try localStorage first (from fresh analysis)
    const local = localStorage.getItem(`tl_result_${id}`)
    if (local) {
      setData(JSON.parse(local))
      setLoading(false)
      return
    }
    // Otherwise fetch from backend
    getAnalysis(id)
      .then(setData)
      .catch(() => {
        // Show demo data so UI is still visible
        setData(DEMO)
      })
      .finally(() => setLoading(false))
  }, [id])

  const copyReport = () => {
    if (!data) return
    const txt = data.claims
      .map((c, i) => `#${i+1} [${c.verdict}] ${c.text} (confidence: ${c.confidence}%)`)
      .join('\n')
    navigator.clipboard.writeText(
      `TruthLens Report — Score: ${data.overall_score}/100\n\n${txt}`
    )
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ animation: 'spin 1s linear infinite', width: 40, height: 40,
          border: '3px solid var(--border)', borderTop: '3px solid var(--gold)',
          borderRadius: '50%' }} />
      </div>
    )
  }

  if (!data) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
        <p style={{ fontFamily: 'var(--font-m)', color: 'var(--text-dim)' }}>Analysis not found.</p>
        <Link to="/"><button className="btn-ghost">← Back Home</button></Link>
      </div>
    )
  }

  const pieData = [
    { name: 'TRUE', value: data.stats?.true_count || 0, color: COLORS.TRUE },
    { name: 'FALSE', value: data.stats?.false_count || 0, color: COLORS.FALSE },
    { name: 'UNCERTAIN', value: data.stats?.uncertain_count || 0, color: COLORS.UNCERTAIN },
  ].filter((d) => d.value > 0)

  return (
    <div style={{ minHeight: '100vh', paddingTop: 90 }}>
      {/* Header bar */}
      <div style={{
        padding: '20px 5%',
        borderBottom: '1px solid var(--border)',
        background: 'var(--bg2)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: 12,
      }}>
        <Link to="/">
          <button className="btn-ghost" style={{ padding: '8px 16px', fontSize: '0.8rem' }}>
            <ArrowLeft size={14} /> Back
          </button>
        </Link>

        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn-ghost" onClick={copyReport} style={{ padding: '8px 16px', fontSize: '0.8rem' }}>
            <Copy size={14} />
            {copied ? 'Copied!' : 'Copy Report'}
          </button>
        </div>
      </div>

      {/* Main layout */}
      <div style={{
        maxWidth: 1280,
        margin: '0 auto',
        padding: '48px 5%',
        display: 'grid',
        gridTemplateColumns: '1fr 340px',
        gap: 32,
        alignItems: 'flex-start',
      }}
        className="results-grid"
      >
        {/* ── LEFT: Claims ── */}
        <div>
          <div className="scroll-fade" style={{ marginBottom: 32 }}>
            <p style={{
              fontFamily: 'var(--font-m)',
              fontSize: '0.72rem',
              letterSpacing: '0.15em',
              color: 'var(--gold)',
              textTransform: 'uppercase',
              marginBottom: 8,
            }}>
              Analysis Complete
            </p>
            <h1 style={{
              fontFamily: 'var(--font-d)',
              fontWeight: 800,
              fontSize: 'clamp(1.6rem, 4vw, 2.4rem)',
              letterSpacing: '-0.02em',
            }}>
              Truth Report
            </h1>
          </div>

          {/* Input preview */}
          <div
            className="glass scroll-fade delay-1"
            style={{ padding: '16px 20px', marginBottom: 28 }}
          >
            <p style={{
              fontFamily: 'var(--font-m)',
              fontSize: '0.75rem',
              color: 'var(--text-dim)',
              letterSpacing: '0.08em',
              marginBottom: 8,
            }}>
              ANALYZED TEXT
            </p>
            <p style={{
              fontFamily: 'var(--font-m)',
              fontSize: '0.85rem',
              color: 'var(--text-mid)',
              lineHeight: 1.6,
              overflow: 'hidden',
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
            }}>
              {data.input_text || 'Analysis from ID: ' + id}
            </p>
          </div>

          {/* Claims */}
          <div className="scroll-fade delay-2" style={{ marginBottom: 16 }}>
            <h2 style={{
              fontFamily: 'var(--font-d)',
              fontWeight: 700,
              fontSize: '1rem',
              color: 'var(--text-mid)',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}>
              {data.claims.length} Claim{data.claims.length !== 1 ? 's' : ''} Analyzed
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {data.claims.map((claim, i) => (
              <ClaimCard
                key={claim.id || i}
                claim={claim}
                index={i}
                style={{ opacity: 0, transform: 'translateY(30px)',
                  animation: `countUp 0.5s ${i * 0.08}s ease forwards` }}
              />
            ))}
          </div>
        </div>

        {/* ── RIGHT: Sidebar ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, position: 'sticky', top: 100 }}>
          {/* Score card */}
          <div className="glass scroll-scale" style={{ padding: '32px 24px', textAlign: 'center' }}>
            <p style={{
              fontFamily: 'var(--font-m)',
              fontSize: '0.7rem',
              letterSpacing: '0.15em',
              color: 'var(--text-dim)',
              textTransform: 'uppercase',
              marginBottom: 24,
            }}>
              Truthfulness Score
            </p>
            <TruthGauge score={data.overall_score} size={180} />
          </div>

          {/* Breakdown chart */}
          {pieData.length > 0 && (
            <div className="glass scroll-fade delay-1" style={{ padding: '24px' }}>
              <p style={{
                fontFamily: 'var(--font-m)',
                fontSize: '0.7rem',
                letterSpacing: '0.15em',
                color: 'var(--text-dim)',
                textTransform: 'uppercase',
                marginBottom: 20,
              }}>
                Claim Breakdown
              </p>
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%" cy="50%"
                    innerRadius={44} outerRadius={68}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color}
                        style={{ filter: `drop-shadow(0 0 6px ${entry.color}80)` }} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
                {pieData.map((d) => (
                  <div key={d.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: d.color }} />
                      <span style={{ fontFamily: 'var(--font-m)', fontSize: '0.78rem', color: 'var(--text-mid)' }}>
                        {d.name}
                      </span>
                    </div>
                    <span style={{ fontFamily: 'var(--font-m)', fontSize: '0.78rem', color: d.color, fontWeight: 600 }}>
                      {d.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Meta stats */}
          <div className="glass scroll-fade delay-2" style={{ padding: '20px 24px' }}>
            {[
              { Icon: Hash,  label: 'Total Claims',    val: data.stats?.total_claims || data.claims.length },
              { Icon: Clock, label: 'Analysis Time',   val: `${data.stats?.analysis_time_seconds || '—'}s` },
            ].map(({ Icon, label, val }) => (
              <div key={label} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '12px 0',
                borderBottom: '1px solid var(--border)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Icon size={13} color="var(--text-dim)" />
                  <span style={{ fontFamily: 'var(--font-m)', fontSize: '0.78rem', color: 'var(--text-dim)' }}>
                    {label}
                  </span>
                </div>
                <span style={{ fontFamily: 'var(--font-m)', fontSize: '0.82rem', color: 'var(--gold)', fontWeight: 600 }}>
                  {val}
                </span>
              </div>
            ))}
          </div>

          {/* Analyze again */}
          <Link to="/" style={{ textDecoration: 'none' }}>
            <button className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
              Analyze Another Text
            </button>
          </Link>
        </div>
      </div>

      <style>{`
        @keyframes countUp {
          to { opacity: 1; transform: translateY(0); }
        }
        @media (max-width: 900px) {
          .results-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  )
}

/* ── Demo data so the UI renders without backend ── */
const DEMO = {
  id: 'demo',
  overall_score: 52,
  verdict: 'MIXED',
  input_text: 'The Eiffel Tower was built in 1887 and stands 350 meters tall. It was designed by Gustave Eiffel and is located in Berlin, Germany. The tower attracts 7 million visitors per year.',
  claims: [
    {
      id: 1, text: 'The Eiffel Tower was built in 1887.',
      verdict: 'FALSE', confidence: 89,
      evidence: [{ url: 'https://wikipedia.org', title: 'Eiffel Tower - Wikipedia',
        snippet: 'Construction began in January 1887 and was completed in March 1889.', stance: 'CONTRADICTS' }],
    },
    {
      id: 2, text: 'The Eiffel Tower stands 350 meters tall.',
      verdict: 'FALSE', confidence: 94,
      evidence: [{ url: 'https://wikipedia.org', title: 'Eiffel Tower',
        snippet: 'The tower is 330 metres (1,083 ft) tall.', stance: 'CONTRADICTS' }],
    },
    {
      id: 3, text: 'It was designed by Gustave Eiffel.',
      verdict: 'TRUE', confidence: 98,
      evidence: [{ url: 'https://britannica.com', title: 'Eiffel Tower - Britannica',
        snippet: 'Designed by engineer Gustave Eiffel for the World Exhibition.', stance: 'SUPPORTS' }],
    },
    {
      id: 4, text: 'The Eiffel Tower is located in Berlin, Germany.',
      verdict: 'FALSE', confidence: 99,
      evidence: [{ url: 'https://wikipedia.org', title: 'Eiffel Tower',
        snippet: 'The Eiffel Tower is on the Champ de Mars in Paris, France.', stance: 'CONTRADICTS' }],
    },
    {
      id: 5, text: 'The tower attracts 7 million visitors per year.',
      verdict: 'UNCERTAIN', confidence: 60,
      evidence: [{ url: 'https://toureiffel.paris', title: 'Official Eiffel Tower site',
        snippet: 'Around 6 to 7 million people visit the Eiffel Tower each year.', stance: 'NEUTRAL' }],
    },
  ],
  stats: { total_claims: 5, true_count: 1, false_count: 3, uncertain_count: 1, analysis_time_seconds: 12.4 },
}

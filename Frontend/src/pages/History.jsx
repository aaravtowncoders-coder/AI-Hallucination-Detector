import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Trash2, ExternalLink, Clock, BarChart2 } from 'lucide-react'
import { getHistory, deleteAnalysis } from '../utils/api'
import { useScrollAnimation } from '../hooks/useScrollAnimation'

function scoreColor(s) {
  if (s >= 75) return 'var(--green)'
  if (s >= 50) return 'var(--amber)'
  return 'var(--red)'
}

export default function History() {
  const [items, setItems]   = useState([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(null)

  useScrollAnimation()

  useEffect(() => {
    getHistory()
      .then(setItems)
      .catch(() => {
        // Fall back to localStorage demo items
        const keys = Object.keys(localStorage).filter((k) => k.startsWith('tl_result_'))
        const parsed = keys.map((k) => {
          try { return JSON.parse(localStorage.getItem(k)) } catch { return null }
        }).filter(Boolean)
        setItems(parsed)
      })
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async (id) => {
    setDeleting(id)
    try {
      await deleteAnalysis(id)
    } catch {
      localStorage.removeItem(`tl_result_${id}`)
    }
    setItems((prev) => prev.filter((i) => i.id !== id))
    setDeleting(null)
  }

  return (
    <div style={{ minHeight: '100vh', paddingTop: 90 }}>
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '60px 5%' }}>
        {/* Header */}
        <div className="scroll-fade" style={{ marginBottom: 48 }}>
          <p style={{
            fontFamily: 'var(--font-m)',
            fontSize: '0.72rem',
            letterSpacing: '0.2em',
            color: 'var(--gold)',
            textTransform: 'uppercase',
            marginBottom: 12,
          }}>
            Past Analyses
          </p>
          <h1 style={{
            fontFamily: 'var(--font-d)',
            fontWeight: 800,
            fontSize: 'clamp(2rem, 5vw, 3rem)',
            letterSpacing: '-0.02em',
            marginBottom: 12,
          }}>
            History
          </h1>
          <p style={{
            fontFamily: 'var(--font-m)',
            fontSize: '0.85rem',
            color: 'var(--text-dim)',
          }}>
            Every analysis you've run, saved locally.
          </p>
        </div>

        {loading && (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
            <div style={{
              width: 36, height: 36,
              border: '2px solid var(--border)',
              borderTop: '2px solid var(--gold)',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
            }} />
          </div>
        )}

        {!loading && items.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '100px 20px',
            border: '1px dashed var(--border)',
            borderRadius: 16,
          }}>
            <div style={{
              width: 60, height: 60,
              margin: '0 auto 20px',
              background: 'var(--gold-dim)',
              borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <BarChart2 size={24} color="var(--gold)" />
            </div>
            <h3 style={{ fontFamily: 'var(--font-d)', fontWeight: 700, marginBottom: 8 }}>
              No analyses yet
            </h3>
            <p style={{ fontFamily: 'var(--font-m)', fontSize: '0.85rem', color: 'var(--text-dim)', marginBottom: 24 }}>
              Run your first analysis to see results here.
            </p>
            <Link to="/"><button className="btn-primary">Start Analyzing</button></Link>
          </div>
        )}

        {!loading && items.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {items.map((item, i) => (
              <div
                key={item.id}
                className={`glass scroll-fade delay-${(i % 5) + 1}`}
                style={{
                  padding: '20px 24px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 20,
                  flexWrap: 'wrap',
                }}
              >
                {/* Score pill */}
                <div style={{
                  minWidth: 52, height: 52,
                  borderRadius: 12,
                  background: `${scoreColor(item.overall_score)}18`,
                  border: `1px solid ${scoreColor(item.overall_score)}40`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexDirection: 'column',
                  flexShrink: 0,
                }}>
                  <span style={{
                    fontFamily: 'var(--font-d)',
                    fontWeight: 800,
                    fontSize: '1.1rem',
                    color: scoreColor(item.overall_score),
                    lineHeight: 1,
                  }}>
                    {item.overall_score}
                  </span>
                  <span style={{ fontSize: '0.6rem', color: 'var(--text-dim)', fontFamily: 'var(--font-m)' }}>
                    /100
                  </span>
                </div>

                {/* Preview text */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{
                    fontFamily: 'var(--font-m)',
                    fontSize: '0.85rem',
                    color: 'var(--text)',
                    lineHeight: 1.5,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    marginBottom: 6,
                  }}>
                    {item.input_text
                      ? item.input_text.slice(0, 100) + (item.input_text.length > 100 ? '…' : '')
                      : `Analysis #${item.id}`}
                  </p>
                  <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 5,
                      fontFamily: 'var(--font-m)', fontSize: '0.72rem', color: 'var(--text-dim)' }}>
                      <Clock size={11} />
                      {item.created_at
                        ? new Date(item.created_at).toLocaleDateString()
                        : 'Recent'}
                    </span>
                    <span style={{
                      fontFamily: 'var(--font-m)', fontSize: '0.72rem', color: 'var(--text-dim)',
                    }}>
                      {item.claims?.length || item.stats?.total_claims || 0} claims
                    </span>
                    <span style={{
                      fontFamily: 'var(--font-m)', fontSize: '0.72rem',
                      color: scoreColor(item.overall_score),
                      fontWeight: 600,
                    }}>
                      {item.verdict || '—'}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                  <Link to={`/results/${item.id}`}>
                    <button className="btn-ghost" style={{ padding: '7px 14px', fontSize: '0.78rem' }}>
                      <ExternalLink size={13} />
                      View
                    </button>
                  </Link>
                  <button
                    className="btn-ghost"
                    onClick={() => handleDelete(item.id)}
                    disabled={deleting === item.id}
                    style={{
                      padding: '7px 10px',
                      color: 'var(--red)',
                      borderColor: 'rgba(239,68,68,0.3)',
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}

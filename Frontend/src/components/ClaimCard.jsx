import { useState } from 'react'
import { ChevronDown, ExternalLink } from 'lucide-react'
import VerdictBadge from './VerdictBadge'

const stanceColor = {
  SUPPORTS:    'var(--green)',
  CONTRADICTS: 'var(--red)',
  NEUTRAL:     'var(--text-dim)',
}

export default function ClaimCard({ claim, index, style }) {
  const [open, setOpen] = useState(false)

  const barColor = {
    TRUE: 'var(--green)',
    FALSE: 'var(--red)',
    UNCERTAIN: 'var(--amber)',
    UNVERIFIABLE: 'var(--text-dim)',
  }[claim.verdict] || 'var(--text-dim)'

  return (
    <div
      className="glass"
      style={{
        padding: '20px 24px',
        transition: 'all 0.25s ease',
        ...style,
      }}
    >
      {/* Header row */}
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 14 }}>
        {/* Index */}
        <span style={{
          minWidth: 28, height: 28,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          borderRadius: 6,
          background: 'var(--gold-dim)',
          border: '1px solid rgba(240,165,0,0.2)',
          color: 'var(--gold)',
          fontFamily: 'var(--font-m)',
          fontSize: '0.72rem',
          fontWeight: 600,
          flexShrink: 0,
          marginTop: 2,
        }}>
          #{index + 1}
        </span>

        {/* Claim text */}
        <p style={{
          flex: 1,
          fontFamily: 'var(--font-m)',
          fontSize: '0.88rem',
          color: 'var(--text)',
          lineHeight: 1.65,
        }}>
          {claim.text}
        </p>

        {/* Verdict badge */}
        <VerdictBadge verdict={claim.verdict} small />
      </div>

      {/* Confidence bar */}
      <div style={{ marginBottom: 14 }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', marginBottom: 6,
        }}>
          <span style={{ color: 'var(--text-dim)', fontSize: '0.72rem', fontFamily: 'var(--font-m)' }}>
            Confidence
          </span>
          <span style={{ color: barColor, fontSize: '0.72rem', fontFamily: 'var(--font-m)', fontWeight: 600 }}>
            {claim.confidence}%
          </span>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{
              width: `${claim.confidence}%`,
              background: barColor,
              boxShadow: `0 0 8px ${barColor}`,
            }}
          />
        </div>
      </div>

      {/* Evidence toggle */}
      {claim.evidence && claim.evidence.length > 0 && (
        <>
          <button
            onClick={() => setOpen(!open)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: 'none', border: 'none', cursor: 'pointer',
              color: 'var(--text-dim)',
              fontFamily: 'var(--font-m)',
              fontSize: '0.78rem',
              padding: 0,
              transition: 'color 0.2s',
            }}
          >
            <ChevronDown
              size={14}
              style={{
                transform: open ? 'rotate(180deg)' : 'none',
                transition: 'transform 0.3s',
              }}
            />
            {open ? 'Hide Evidence' : `View ${claim.evidence.length} source${claim.evidence.length > 1 ? 's' : ''}`}
          </button>

          {open && (
            <div style={{
              marginTop: 14,
              display: 'flex', flexDirection: 'column', gap: 10,
              borderTop: '1px solid var(--border)',
              paddingTop: 14,
            }}>
              {claim.evidence.map((ev, i) => (
                <div key={i} style={{
                  padding: '12px 14px',
                  background: 'rgba(255,255,255,0.03)',
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, gap: 8 }}>
                    <span style={{
                      fontFamily: 'var(--font-m)',
                      fontSize: '0.8rem',
                      color: 'var(--text)',
                      fontWeight: 500,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}>
                      {ev.title || ev.url}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                      <span style={{
                        fontSize: '0.68rem',
                        fontFamily: 'var(--font-m)',
                        color: stanceColor[ev.stance] || 'var(--text-dim)',
                        fontWeight: 600,
                        letterSpacing: '0.06em',
                      }}>
                        {ev.stance}
                      </span>
                      <a href={ev.url} target="_blank" rel="noopener noreferrer"
                        style={{ color: 'var(--text-dim)', lineHeight: 0 }}>
                        <ExternalLink size={12} />
                      </a>
                    </div>
                  </div>
                  <p style={{
                    fontFamily: 'var(--font-m)',
                    fontSize: '0.78rem',
                    color: 'var(--text-dim)',
                    lineHeight: 1.6,
                  }}>
                    {ev.snippet}
                  </p>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'

function scoreColor(score) {
  if (score >= 75) return 'var(--green)'
  if (score >= 50) return 'var(--amber)'
  return 'var(--red)'
}

function scoreLabel(score) {
  if (score >= 90) return 'HIGHLY ACCURATE'
  if (score >= 70) return 'MOSTLY TRUE'
  if (score >= 50) return 'MIXED'
  if (score >= 30) return 'MOSTLY FALSE'
  return 'HIGHLY INACCURATE'
}

export default function TruthGauge({ score = 0, size = 200, animate = true }) {
  const [displayed, setDisplayed] = useState(animate ? 0 : score)
  const raf = useRef(null)

  useEffect(() => {
    if (!animate) { setDisplayed(score); return }
    const start = performance.now()
    const duration = 1400
    const from = 0

    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1)
      const ease = 1 - Math.pow(1 - t, 3)
      setDisplayed(Math.round(from + (score - from) * ease))
      if (t < 1) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [score, animate])

  const r      = size * 0.38
  const cx     = size / 2
  const cy     = size / 2
  const circ   = 2 * Math.PI * r
  const fill   = circ * (displayed / 100)
  const color  = scoreColor(displayed)

  return (
    <div style={{ textAlign: 'center', position: 'relative', display: 'inline-block' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Background ring */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={size * 0.055}
        />
        {/* Progress ring */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke={color}
          strokeWidth={size * 0.055}
          strokeLinecap="round"
          strokeDasharray={`${fill} ${circ - fill}`}
          strokeDashoffset={circ * 0.25}
          style={{
            filter: `drop-shadow(0 0 10px ${color})`,
            transition: 'stroke-dasharray 0.05s linear',
          }}
        />
        {/* Score number */}
        <text
          x={cx} y={cy - 6}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={color}
          fontSize={size * 0.22}
          fontWeight="800"
          fontFamily="var(--font-d)"
          style={{ filter: `drop-shadow(0 0 8px ${color})` }}
        >
          {displayed}
        </text>
        {/* /100 */}
        <text
          x={cx} y={cy + size * 0.13}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="var(--text-dim)"
          fontSize={size * 0.075}
          fontFamily="var(--font-m)"
        >
          / 100
        </text>
      </svg>

      {/* Label below */}
      <div style={{
        marginTop: 8,
        fontFamily: 'var(--font-d)',
        fontWeight: 700,
        fontSize: '0.75rem',
        letterSpacing: '0.12em',
        color,
        textShadow: `0 0 12px ${color}`,
      }}>
        {scoreLabel(displayed)}
      </div>
    </div>
  )
}

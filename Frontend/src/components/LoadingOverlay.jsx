import { useState, useEffect } from 'react'

const steps = [
  'Extracting factual claims...',
  'Searching the web for evidence...',
  'Cross-referencing sources...',
  'Verifying with AI judge...',
  'Calculating truth score...',
]

export default function LoadingOverlay({ visible }) {
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (!visible) { setStep(0); return }
    const timer = setInterval(() => {
      setStep((s) => (s + 1) % steps.length)
    }, 1800)
    return () => clearInterval(timer)
  }, [visible])

  if (!visible) return null

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 200,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'rgba(6,6,15,0.96)',
      backdropFilter: 'blur(24px)',
    }}>
      {/* Radar */}
      <div style={{ position: 'relative', width: 200, height: 200, marginBottom: 48 }}>
        {/* Rings */}
        {[200, 140, 80].map((size, i) => (
          <div key={i} style={{
            position: 'absolute',
            top: '50%', left: '50%',
            width: size, height: size,
            transform: 'translate(-50%, -50%)',
            borderRadius: '50%',
            border: `1px solid rgba(240,165,0,${0.1 + i * 0.08})`,
          }} />
        ))}

        {/* Pulse rings */}
        {[0, 0.5, 1].map((delay) => (
          <div key={delay} style={{
            position: 'absolute',
            top: '50%', left: '50%',
            width: 80, height: 80,
            transform: 'translate(-50%, -50%)',
            borderRadius: '50%',
            border: '2px solid var(--gold)',
            animation: `pulseRing 2.4s ${delay}s cubic-bezier(0,0.2,0.8,1) infinite`,
          }} />
        ))}

        {/* Sweep */}
        <div style={{
          position: 'absolute',
          top: '50%', left: '50%',
          width: '50%', height: '50%',
          transformOrigin: '0% 100%',
          animation: 'radarSweep 2s linear infinite',
        }}>
          <div style={{
            position: 'absolute',
            bottom: 0, left: 0,
            width: 2, height: '100%',
            background: 'linear-gradient(transparent, var(--gold))',
            transformOrigin: 'bottom',
          }} />
        </div>

        {/* Sweep gradient fan */}
        <div style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          background: 'conic-gradient(from 0deg, rgba(240,165,0,0.15) 0deg, transparent 60deg)',
          animation: 'radarSweep 2s linear infinite',
        }} />

        {/* Center dot */}
        <div style={{
          position: 'absolute',
          top: '50%', left: '50%',
          width: 8, height: 8,
          transform: 'translate(-50%, -50%)',
          borderRadius: '50%',
          background: 'var(--gold)',
          boxShadow: '0 0 16px var(--gold)',
        }} />
      </div>

      {/* Step text */}
      <p style={{
        fontFamily: 'var(--font-m)',
        fontSize: '0.9rem',
        color: 'var(--gold)',
        letterSpacing: '0.08em',
        marginBottom: 12,
        height: 22,
        transition: 'opacity 0.4s',
      }}>
        {steps[step]}
      </p>

      {/* Progress dots */}
      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        {steps.map((_, i) => (
          <div key={i} style={{
            width: i === step ? 24 : 6,
            height: 6,
            borderRadius: 3,
            background: i <= step ? 'var(--gold)' : 'var(--border)',
            transition: 'all 0.4s ease',
          }} />
        ))}
      </div>

      {/* Tiny label */}
      <p style={{
        marginTop: 32,
        fontFamily: 'var(--font-m)',
        fontSize: '0.72rem',
        color: 'var(--text-dim)',
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
      }}>
        This may take 10–30 seconds
      </p>
    </div>
  )
}

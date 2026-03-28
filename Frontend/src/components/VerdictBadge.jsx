const config = {
  TRUE:         { color: 'var(--green)', bg: 'rgba(34,197,94,0.12)',  label: '✓ TRUE' },
  FALSE:        { color: 'var(--red)',   bg: 'rgba(239,68,68,0.12)',   label: '✗ FALSE' },
  UNCERTAIN:    { color: 'var(--amber)', bg: 'rgba(245,158,11,0.12)', label: '? UNCERTAIN' },
  UNVERIFIABLE: { color: 'rgba(238,234,220,0.4)', bg: 'rgba(255,255,255,0.05)', label: '— UNVERIFIABLE' },
}

export default function VerdictBadge({ verdict, small = false }) {
  const c = config[verdict] || config.UNVERIFIABLE
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: small ? '3px 10px' : '5px 14px',
      borderRadius: 999,
      border: `1px solid ${c.color}`,
      background: c.bg,
      color: c.color,
      fontFamily: 'var(--font-m)',
      fontSize: small ? '0.68rem' : '0.75rem',
      fontWeight: 600,
      letterSpacing: '0.08em',
      whiteSpace: 'nowrap',
      boxShadow: `0 0 12px ${c.bg}`,
    }}>
      {c.label}
    </span>
  )
}

import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Shield, Clock, BookOpen, Home, Menu, X } from 'lucide-react'

const links = [
  { to: '/',           label: 'Home',        Icon: Home },
  { to: '/how',        label: 'How It Works', Icon: BookOpen },
  { to: '/history',    label: 'History',     Icon: Clock },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen]         = useState(false)
  const loc = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [loc])

  return (
    <header
      style={{
        position: 'fixed',
        top: 0, left: 0, right: 0,
        zIndex: 100,
        padding: '0 5%',
        transition: 'all 0.4s ease',
        background: scrolled
          ? 'rgba(6,6,15,0.85)'
          : 'transparent',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        borderBottom: scrolled ? '1px solid var(--border)' : '1px solid transparent',
      }}
    >
      <nav style={{
        maxWidth: 1280,
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 70,
      }}>
        {/* Logo */}
        <Link to="/" style={{
          display: 'flex', alignItems: 'center', gap: 10,
          textDecoration: 'none',
        }}>
          <div style={{
            width: 36, height: 36,
            background: 'var(--gold)',
            borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 20px var(--gold-glow)',
          }}>
            <Shield size={18} color="var(--bg)" strokeWidth={2.5} />
          </div>
          <span style={{
            fontFamily: 'var(--font-d)',
            fontWeight: 800,
            fontSize: '1.1rem',
            letterSpacing: '0.06em',
            color: 'var(--text)',
          }}>
            TRUTH<span style={{ color: 'var(--gold)' }}>LENS</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <div style={{
          display: 'flex', gap: 4,
          '@media (max-width: 768px)': { display: 'none' },
        }} className="desktop-nav">
          {links.map(({ to, label, Icon }) => (
            <Link
              key={to}
              to={to}
              style={{
                display: 'flex', alignItems: 'center', gap: 7,
                padding: '8px 16px',
                borderRadius: 999,
                textDecoration: 'none',
                fontFamily: 'var(--font-m)',
                fontSize: '0.82rem',
                letterSpacing: '0.04em',
                fontWeight: 500,
                color: loc.pathname === to ? 'var(--gold)' : 'var(--text-mid)',
                background: loc.pathname === to ? 'var(--gold-dim)' : 'transparent',
                border: `1px solid ${loc.pathname === to ? 'rgba(240,165,0,0.25)' : 'transparent'}`,
                transition: 'all 0.2s',
              }}
            >
              <Icon size={14} />
              {label}
            </Link>
          ))}
        </div>

        {/* CTA */}
        <Link to="/" style={{ textDecoration: 'none' }} className="desktop-cta">
          <button className="btn-primary" style={{ padding: '9px 22px', fontSize: '0.8rem' }}>
            Analyze Text
          </button>
        </Link>

        {/* Mobile menu toggle */}
        <button
          className="mobile-menu-btn"
          onClick={() => setOpen(!open)}
          style={{
            display: 'none',
            background: 'none',
            border: '1px solid var(--border)',
            borderRadius: 8,
            padding: '6px 10px',
            color: 'var(--text)',
            cursor: 'pointer',
          }}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {/* Mobile dropdown */}
      {open && (
        <div style={{
          padding: '16px 5% 24px',
          background: 'rgba(6,6,15,0.95)',
          borderTop: '1px solid var(--border)',
          display: 'flex', flexDirection: 'column', gap: 4,
        }}>
          {links.map(({ to, label, Icon }) => (
            <Link
              key={to}
              to={to}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '12px 16px',
                borderRadius: 10,
                textDecoration: 'none',
                color: loc.pathname === to ? 'var(--gold)' : 'var(--text-mid)',
                background: loc.pathname === to ? 'var(--gold-dim)' : 'transparent',
                fontFamily: 'var(--font-m)',
                fontSize: '0.88rem',
              }}
            >
              <Icon size={15} />
              {label}
            </Link>
          ))}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav, .desktop-cta { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
        }
      `}</style>
    </header>
  )
}

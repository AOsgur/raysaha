// Mobil alt navigasyon – FotMob tarzı
import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Users, Calendar, BarChart2 } from 'lucide-react'

const TABS = [
  { yol: '/',              etiket: 'Ana Sayfa',     Ikon: LayoutDashboard },
  { yol: '/oyuncular',     etiket: 'Oyuncular',     Ikon: Users },
  { yol: '/maclar',        etiket: 'Maçlar',        Ikon: Calendar },
  { yol: '/istatistikler', etiket: 'İstatistik',    Ikon: BarChart2 },
]

export default function MobileNav() {
  return (
    <nav style={{
      position: 'fixed', bottom: 0, left: 0, right: 0,
      background: 'var(--bg-card)',
      borderTop: '1px solid var(--border-subtle)',
      display: 'flex',
      zIndex: 200,
      paddingBottom: 'env(safe-area-inset-bottom, 0)',
    }}>
      {TABS.map(({ yol, etiket, Ikon }) => (
        <NavLink
          key={yol}
          to={yol}
          end={yol === '/'}
          style={({ isActive }) => ({
            flex: 1, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            padding: '10px 4px 8px',
            textDecoration: 'none',
            color: isActive ? 'var(--gold)' : 'var(--text-tertiary)',
            position: 'relative',
            transition: 'color 0.2s',
          })}
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <div style={{
                  position: 'absolute', top: 0, left: '20%', right: '20%',
                  height: 2,
                  background: 'linear-gradient(90deg, transparent, var(--gold), transparent)',
                }} />
              )}
              <Ikon
                size={20}
                strokeWidth={isActive ? 2.5 : 2}
                color={isActive ? 'var(--gold)' : 'var(--text-tertiary)'}
              />
              <span style={{
                fontSize: 10, marginTop: 3,
                fontWeight: isActive ? 700 : 400,
                fontFamily: 'DM Sans',
              }}>
                {etiket}
              </span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}

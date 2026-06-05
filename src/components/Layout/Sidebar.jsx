// Kenar çubuğu – FotMob / EA FC premium
import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Users, Calendar, BarChart2 } from 'lucide-react'

const MENU = [
  { yol: '/',              etiket: 'Ana Sayfa',     Ikon: LayoutDashboard },
  { yol: '/oyuncular',     etiket: 'Oyuncular',     Ikon: Users },
  { yol: '/maclar',        etiket: 'Maçlar',        Ikon: Calendar },
  { yol: '/istatistikler', etiket: 'İstatistikler', Ikon: BarChart2 },
]

export default function Sidebar() {
  return (
    <aside style={{
      width: 260, minHeight: '100vh',
      background: 'linear-gradient(180deg, #0D4A35 0%, #0B3D2E 40%, #082E22 100%)',
      borderRight: '1px solid rgba(212,175,55,0.1)',
      display: 'flex', flexDirection: 'column',
      position: 'fixed', top: 0, left: 0, bottom: 0,
      zIndex: 100,
    }}>

      {/* Logo */}
      <div style={{ padding: '28px 20px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* İkon kutusu */}
          <div style={{
            width: 42, height: 42, borderRadius: 12,
            background: 'rgba(212,175,55,0.15)',
            border: '1px solid rgba(212,175,55,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <span style={{ fontSize: 20 }}>⚽</span>
          </div>
          <div>
            <div style={{
              fontFamily: 'Outfit', fontWeight: 800, fontSize: 22,
              letterSpacing: '-0.5px', lineHeight: 1,
              color: 'var(--gold)',
            }}>
              RaySaha
            </div>
            <div style={{
              fontSize: 10, color: 'rgba(212,175,55,0.6)',
              letterSpacing: 1.5, textTransform: 'uppercase',
              fontWeight: 600, marginTop: 2,
            }}>
              Kadro Yönetimi
            </div>
          </div>
        </div>
        <div style={{
          marginTop: 20, height: 1,
          background: 'linear-gradient(90deg, transparent, rgba(212,175,55,0.2), transparent)',
        }} />
      </div>

      {/* Nav */}
      <nav style={{ padding: '4px 12px', flex: 1 }}>
        <p style={{
          fontSize: 9, fontWeight: 700, letterSpacing: 2,
          color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase',
          padding: '0 8px', marginBottom: 8,
        }}>Menü</p>

        {MENU.map(({ yol, etiket, Ikon }) => (
          <NavLink
            key={yol}
            to={yol}
            end={yol === '/'}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 12px',
              borderRadius: 10, marginBottom: 2,
              textDecoration: 'none',
              color: isActive ? '#FFFFFF' : 'rgba(255,255,255,0.55)',
              background: isActive
                ? 'rgba(212,175,55,0.12)'
                : 'transparent',
              borderLeft: `3px solid ${isActive ? 'var(--gold)' : 'transparent'}`,
              fontWeight: isActive ? 600 : 400,
              fontSize: 14,
              fontFamily: 'DM Sans',
              transition: 'all 0.15s',
            })}
          >
            {({ isActive }) => (
              <>
                <Ikon
                  size={18}
                  color={isActive ? 'var(--gold)' : 'rgba(255,255,255,0.5)'}
                  strokeWidth={isActive ? 2.5 : 2}
                />
                <span style={{ flex: 1 }}>{etiket}</span>
                {isActive && (
                  <div style={{
                    width: 5, height: 5, borderRadius: '50%',
                    background: 'var(--gold)',
                    boxShadow: '0 0 6px var(--gold)',
                  }} />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Alt */}
      <div style={{
        padding: '16px 20px',
        borderTop: '1px solid rgba(212,175,55,0.08)',
      }}>
        <div style={{
          fontSize: 10, color: 'rgba(255,255,255,0.25)',
          textAlign: 'center', letterSpacing: 0.5,
        }}>
          RaySaha v1.0
        </div>
      </div>
    </aside>
  )
}

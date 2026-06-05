// Ana layout – Sidebar (desktop ≥1024) + MobileNav (mobil)
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import MobileNav from './MobileNav'

export default function Layout() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <style>{`
        @media (min-width: 1024px) {
          .lg-sidebar-wrap { display: block !important; }
          .main-area       { margin-left: 260px !important; }
          .mob-nav-wrap    { display: none !important; }
        }
      `}</style>

      {/* Desktop sidebar */}
      <div className="lg-sidebar-wrap" style={{ display: 'none' }}>
        <Sidebar />
      </div>

      {/* İçerik */}
      <main className="main-area" style={{ padding: '28px 24px', minHeight: '100vh' }}>
        <Outlet />
      </main>

      {/* Mobil alt nav */}
      <div className="mob-nav-wrap">
        <MobileNav />
      </div>
    </div>
  )
}

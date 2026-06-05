// Uygulama router tanımı
import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom'
import { ToastProvider } from './components/UI/Toast'
import Layout from './components/Layout/Layout'
import Dashboard from './pages/Dashboard'
import Oyuncular from './pages/Oyuncular'
import Maclar from './pages/Maclar'
import MacOlustur from './pages/MacOlustur'
import MacDetay from './pages/MacDetay'
import MacPaylas from './pages/MacPaylas'
import Istatistikler from './pages/Istatistikler'

// Layout içindeki sayfalar – Toast + Sidebar/MobileNav ile
function AppLayout() {
  return (
    <ToastProvider>
      <Layout />
    </ToastProvider>
  )
}

// Paylaşım sayfası – nav/sidebar olmadan, Toast ile
function PaylasSayfa() {
  return (
    <ToastProvider>
      <MacPaylas />
    </ToastProvider>
  )
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true,              element: <Dashboard />    },
      { path: 'oyuncular',        element: <Oyuncular />    },
      { path: 'maclar',           element: <Maclar />       },
      { path: 'mac/yeni',         element: <MacOlustur />   },
      { path: 'mac/:id',          element: <MacDetay />     },
      { path: 'istatistikler',    element: <Istatistikler /> },
    ],
  },
  {
    path: '/mac/:id/paylas',
    element: <PaylasSayfa />,
  },
])

export default function App() {
  return <RouterProvider router={router} />
}

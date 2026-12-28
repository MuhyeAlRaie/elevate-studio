import { Component, lazy, Suspense, useEffect, type ReactNode } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation, useOutletContext } from 'react-router-dom'
import { FactoryShell, WorkspaceShell, type WorkspaceContext } from './components/layout/AppShell'
import { Toaster } from './components/layout/ui'
import { AdminCompanies, AdminMaterials, AdminModels, AdminOverview, AdminSubscriptions } from './pages/AdminDashboard'
import BrandingSettings from './pages/BrandingSettings'
import Dashboard from './pages/Dashboard'
import FactoryOrders from './pages/FactoryOrders'
import LandingPage from './pages/LandingPage'
import Projects from './pages/Projects'
import { useLang } from './utils/i18n'

const Configurator = lazy(() => import('./pages/Configurator'))

function CompanyOrders() {
  const { company } = useOutletContext<WorkspaceContext>()
  return <FactoryOrders company={company} />
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

/** Shows a way forward if WebGL is unavailable or a page fails, rather than a blank screen. */
class Boundary extends Component<{ children: ReactNode; title: string; body: string; action: string }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="grid min-h-dvh place-items-center p-6 text-center"><div className="max-w-md">
        <h1 className="text-2xl">{this.props.title}</h1><p className="mt-3 text-steel">{this.props.body}</p>
        <button type="button" className="mt-6 min-h-11 rounded-lg bg-ink px-5 font-medium text-white" onClick={() => { window.location.hash = '/'; window.location.reload() }}>{this.props.action}</button>
      </div></div>
    )
  }
}

export default function App() {
  const { lang, L } = useLang()
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr' }, [lang])
  return (
    <Boundary title={L('This page could not be displayed', 'تعذر عرض هذه الصفحة')} body={L('The 3D view needs WebGL. Turn on hardware acceleration in the browser settings, or open the demo in a recent version of Chrome, Edge or Safari.', 'يحتاج العرض ثلاثي الأبعاد إلى WebGL. فعّل تسريع الأجهزة في إعدادات المتصفح، أو افتح العرض في إصدار حديث من Chrome أو Edge أو Safari.')} action={L('Reload the demo', 'إعادة تحميل العرض')}>
      {/* Hash addresses keep refresh and shared links working on static hosts such as GitHub Pages. */}
      <HashRouter>
        <ScrollToTop />
        <Suspense fallback={<div className="grid min-h-dvh place-items-center text-steel">{L('Loading…', 'جارٍ التحميل…')}</div>}>
          <Routes>
            <Route index element={<LandingPage />} />
            <Route path="studio/:slug" element={<Configurator />} />
            <Route path="workspace/:slug" element={<WorkspaceShell />}>
              <Route index element={<Dashboard />} />
              <Route path="projects" element={<Projects />} />
              <Route path="orders" element={<CompanyOrders />} />
              <Route path="branding" element={<BrandingSettings />} />
            </Route>
            <Route path="factory" element={<FactoryShell />}>
              <Route index element={<AdminOverview />} />
              <Route path="orders" element={<FactoryOrders />} />
              <Route path="companies" element={<AdminCompanies />} />
              <Route path="materials" element={<AdminMaterials />} />
              <Route path="models" element={<AdminModels />} />
              <Route path="subscriptions" element={<AdminSubscriptions />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </HashRouter>
      <Toaster />
    </Boundary>
  )
}

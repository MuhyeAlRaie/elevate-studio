import { Check, ChevronDown, Factory, Home, Plus, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate, useParams } from 'react-router-dom'
import { FACTORY } from '../../data/companies'
import type { Company } from '../../types'
import { useLang } from '../../utils/i18n'
import { app, resetDemo } from '../../utils/storage'
import { NewDesignModal } from '../modals/NewDesignModal'
import { brandVars, Button, cx, LanguageSwitch, Logo, toast } from './ui'

const FACTORY_BRAND = { primary: '#1c1f23', secondary: '#c6a56d' }

export interface WorkspaceContext { company: Company; newDesign: () => void }

export function useWorkspaceCompany() {
  const { slug } = useParams()
  const companies = app.use((s) => s.companies)
  return companies.find((c) => c.slug === slug) ?? companies[0]
}

/** Header, navigation and brand colours for a company workspace. */
export function WorkspaceShell() {
  const company = useWorkspaceCompany()
  const { L, tx } = useLang()
  const [creating, setCreating] = useState(false)
  const base = `/workspace/${company.slug}`
  useEffect(() => { app.set({ activeCompanyId: company.id }) }, [company.id])
  return (
    <Shell brand={company} home={base}
      mark={<><Logo company={company} size={34} color="var(--brand2)" /><span className="font-display text-[16px] font-medium">{tx(company.name)}</span></>}
      links={[[base, L('Overview', 'نظرة عامة')], [`${base}/projects`, L('Projects', 'المشاريع')], [`${base}/orders`, L('Factory orders', 'طلبات المصنع')], [`${base}/branding`, L('Branding', 'الهوية')]]}
      action={<Button onClick={() => setCreating(true)} className="border-transparent !bg-brand2 !text-ink hover:brightness-110"><Plus size={18} /><span className="max-sm:sr-only">{L('New design', 'تصميم جديد')}</span></Button>}>
      <Outlet context={{ company, newDesign: () => setCreating(true) } satisfies WorkspaceContext} />
      {creating && <NewDesignModal company={company} onClose={() => setCreating(false)} />}
    </Shell>
  )
}

export function FactoryShell() {
  const { L, tx } = useLang()
  return (
    <Shell brand={FACTORY_BRAND} home="/factory"
      mark={<><span className="grid size-9 place-items-center rounded-lg bg-brand2 text-ink"><Factory size={19} /></span><span><span className="block font-display text-[16px] font-medium leading-tight">{tx(FACTORY.full)}</span><span className="block text-xs opacity-70">{L('Factory admin', 'إدارة المصنع')}</span></span></>}
      links={[['/factory', L('Overview', 'نظرة عامة')], ['/factory/orders', L('Orders', 'الطلبات')], ['/factory/companies', L('Companies', 'الشركات')], ['/factory/materials', L('Materials', 'المواد')], ['/factory/models', L('Cabin models', 'طرازات الكبائن')], ['/factory/subscriptions', L('Subscriptions', 'الاشتراكات')]]}>
      <Outlet />
    </Shell>
  )
}

function Shell({ brand, home, mark, links, action, children }: {
  brand: { primary: string; secondary: string }; home: string; mark: React.ReactNode; links: [string, string][]; action?: React.ReactNode; children: React.ReactNode
}) {
  const { L } = useLang()
  return (
    <div style={brandVars(brand)} className="flex min-h-dvh flex-col bg-mist">
      <header className="sticky top-0 z-30 bg-brand text-brand-ink transition-colors duration-500">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center gap-x-6 px-4 sm:px-6">
          <Link to={home} className="flex min-h-16 items-center gap-3">{mark}</Link>
          <nav aria-label={L('Main', 'الرئيسية')} className="thin-scroll order-last flex w-full gap-1 overflow-x-auto lg:order-none lg:w-auto lg:self-stretch">
            {links.map(([to, name]) => (
              <NavLink key={to} to={to} end={to === home} className={({ isActive }) => cx('flex min-h-11 items-center whitespace-nowrap border-b-2 px-3 text-sm font-medium transition lg:min-h-16', isActive ? 'border-brand2' : 'border-transparent opacity-75 hover:opacity-100')}>{name}</NavLink>
            ))}
          </nav>
          <div className="ms-auto flex items-center gap-1.5"><LanguageSwitch className="hidden sm:block" /><WorkspaceMenu />{action}</div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-8 sm:px-6">{children}</main>
      <footer className="mx-auto w-full max-w-[1360px] px-4 pb-8 text-[13px] text-steel sm:px-6">{L('Elevate Studio demonstration. All companies, projects and orders are fictional sample data stored in this browser.', 'عرض توضيحي من Elevate Studio. جميع الشركات والمشاريع والطلبات بيانات خيالية محفوظة في هذا المتصفح.')}</footer>
    </div>
  )
}

/** Presenter's switch between the three branded workspaces and the factory. */
function WorkspaceMenu() {
  const { L, tx, lang, setLang } = useLang()
  const companies = app.use((s) => s.companies)
  const { slug } = useParams()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const off = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === 'Escape' : !box.current?.contains(e.target as Node)) setOpen(false) }
    window.addEventListener('pointerdown', off); window.addEventListener('keydown', off)
    return () => { window.removeEventListener('pointerdown', off); window.removeEventListener('keydown', off) }
  }, [open])
  const go = (to: string) => { setOpen(false); navigate(to) }
  const item = 'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start text-sm hover:bg-mist'
  return (
    <div ref={box} className="relative">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium hover:bg-current/10">{L('Switch view', 'تبديل العرض')}<ChevronDown size={16} /></button>
      {open && (
        <div className="absolute end-0 top-full z-40 mt-2 w-72 animate-rise rounded-xl border border-line bg-white p-2 text-ink shadow-lift">
          <p className="px-3 pb-1 pt-2 text-[13px] text-steel">{L('Company workspaces', 'مساحات عمل الشركات')}</p>
          {companies.map((c) => (
            <button key={c.id} type="button" className={item} onClick={() => go(`/workspace/${c.slug}`)}>
              <span className="grid size-8 place-items-center rounded-md" style={{ background: c.primary }}><Logo company={c} size={18} color={c.secondary} /></span>
              <span className="flex-1 font-medium">{tx(c.name)}</span>{c.slug === slug && <Check size={16} />}
            </button>
          ))}
          <hr className="my-2 border-line" />
          <button type="button" className={item} onClick={() => go('/factory')}><span className="grid size-8 place-items-center rounded-md bg-ink text-champagne"><Factory size={16} /></span><span className="font-medium">{L('Factory admin', 'إدارة المصنع')}</span></button>
          <button type="button" className={item} onClick={() => go('/')}><span className="grid size-8 place-items-center rounded-md bg-mist"><Home size={16} /></span>{L('Landing page', 'الصفحة الرئيسية')}</button>
          <button type="button" className={cx(item, 'sm:hidden')} onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}>{lang === 'en' ? 'العربية' : 'English'}</button>
          <button type="button" className={item} onClick={() => { resetDemo(); setOpen(false); toast(L('Sample data restored', 'تمت استعادة البيانات النموذجية')) }}><span className="grid size-8 place-items-center rounded-md bg-mist"><RotateCcw size={15} /></span>{L('Restore sample data', 'استعادة البيانات النموذجية')}</button>
        </div>
      )}
    </div>
  )
}

export function PageTitle({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-2xl sm:text-[28px]">{title}</h1>{sub && <p className="mt-1.5 max-w-prose text-steel">{sub}</p>}</div>{action}</div>
}

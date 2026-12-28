import { ArrowRight } from 'lucide-react'
import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import { DesignRows, Stat } from '../components/dashboard/parts'
import type { WorkspaceContext } from '../components/layout/AppShell'
import { Button, buttonClass, Card, Logo, previewSrc } from '../components/layout/ui'
import { formatAgo, formatDate, useLang } from '../utils/i18n'
import { app, designStatus } from '../utils/storage'

export const PLANS = { starter: { en: 'Starter', ar: 'الأساسية' }, professional: { en: 'Professional', ar: 'الاحترافية' }, enterprise: { en: 'Enterprise', ar: 'المؤسسات' } }

export default function Dashboard() {
  const { company, newDesign } = useOutletContext<WorkspaceContext>()
  const { L, tx, lang } = useLang()
  const navigate = useNavigate()
  const allDesigns = app.use((s) => s.designs)
  const orders = app.use((s) => s.orders)
  const models = app.use((s) => s.models)
  const designs = allDesigns.filter((d) => d.companyId === company.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  const count = (s: string) => designs.filter((d) => designStatus(d.id, orders) === s).length
  const latest = designs[0]
  const base = `/workspace/${company.slug}`
  const sub = company.subscription
  const all = <Link to={`${base}/projects`} className="inline-flex items-center gap-1.5 text-sm font-medium hover:underline">{L('All projects', 'كل المشاريع')}<ArrowRight size={15} className="rtl:-scale-x-100" /></Link>

  return (
    <div className="space-y-6">
      <section className="grid overflow-hidden rounded-2xl border border-line bg-white lg:grid-cols-[1.15fr_1fr]">
        {latest ? (
          <div className="flex bg-canvas max-sm:flex-col">
            <img src={previewSrc(latest.preview)} alt="" className="h-64 object-contain sm:h-[340px] sm:w-[46%] sm:object-cover" />
            <div className="flex flex-1 flex-col justify-center p-6 sm:p-8">
              <p className="text-sm text-steel">{L('Last edited', 'آخر تعديل')} {formatAgo(latest.updatedAt, lang)}</p>
              <h1 className="mt-2 text-2xl sm:text-[28px]">{tx(latest.projectName)}</h1>
              <p className="mt-2 text-steel">{tx(models.find((m) => m.id === latest.config.modelId)!.name)}<br /><bdi className="tabular-nums">{latest.config.dims.width} × {latest.config.dims.depth} × {latest.config.dims.height} mm</bdi></p>
              <div className="mt-6"><Link to={`/studio/${company.slug}?design=${latest.id}`} className={buttonClass('primary', 'min-h-11')}>{L('Continue designing', 'متابعة التصميم')}</Link></div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-start justify-center bg-canvas p-8"><h1 className="text-2xl">{L('No designs yet', 'لا توجد تصاميم بعد')}</h1><p className="mt-2 text-steel">{L('Create the first cabin for this company.', 'أنشئ أول كابينة لهذه الشركة.')}</p><Button variant="primary" className="mt-5" onClick={newDesign}>{L('New design', 'تصميم جديد')}</Button></div>
        )}
        <div className="grid grid-cols-2 content-center gap-1 p-4 sm:p-6">
          <Stat value={designs.length} label={L('Total projects', 'إجمالي المشاريع')} onClick={() => navigate(`${base}/projects`)} />
          <Stat value={count('active')} label={L('Active designs', 'التصاميم النشطة')} onClick={() => navigate(`${base}/projects?status=active`)} />
          <Stat value={count('submitted')} label={L('Submitted orders', 'الطلبات المرسلة')} onClick={() => navigate(`${base}/projects?status=submitted`)} />
          <Stat value={count('approved')} label={L('Approved designs', 'التصاميم المعتمدة')} onClick={() => navigate(`${base}/projects?status=approved`)} />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
        <Card title={L('Recent projects', 'أحدث المشاريع')} action={all}><DesignRows designs={designs.slice(0, 5)} company={company} /></Card>
        <div className="space-y-6">
          <Card title={L('Subscription', 'الاشتراك')}>
            <p className="text-lg font-medium">{tx(PLANS[sub.plan])}{sub.status === 'trial' && ` (${L('trial', 'تجريبي')})`}</p>
            <p className="text-sm text-steel">{L('Renews', 'يتجدد')} {formatDate(sub.renewsAt, lang)}</p>
            <Meter label={L('Team seats', 'مقاعد الفريق')} used={sub.seatsUsed} total={sub.seats} />
            <Meter label={L('Designs this year', 'تصاميم هذا العام')} used={designs.length} total={sub.designQuota} />
          </Card>
          <Card title={L('Company branding', 'هوية الشركة')} action={<Link to={`${base}/branding`} className="text-sm font-medium hover:underline">{L('Edit', 'تعديل')}</Link>}>
            <div className="flex items-center gap-4">
              <span className="grid size-14 place-items-center rounded-xl bg-brand"><Logo company={company} size={30} color="var(--brand2)" /></span>
              <div className="flex gap-2">{[company.primary, company.secondary].map((c) => <span key={c} className="flex items-center gap-2 text-sm"><span className="size-6 rounded-full border border-ink/10" style={{ background: c }} /><bdi className="uppercase">{c}</bdi></span>)}</div>
            </div>
            <p className="mt-4 text-sm text-steel">{L('Designer link', 'رابط المصمم')}</p>
            <p dir="ltr" className="truncate text-sm font-medium rtl:text-right">/studio/{company.slug}</p>
          </Card>
        </div>
      </div>

      <Card title={L('Recent configurations', 'أحدث التكوينات')}>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {designs.slice(0, 6).map((d) => (
            <Link key={d.id} to={`/studio/${company.slug}?design=${d.id}`} className="group">
              <div className="overflow-hidden rounded-xl bg-canvas"><img src={previewSrc(d.preview)} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-[1.04]" /></div>
              <p className="mt-2 text-sm font-medium leading-snug group-hover:underline">{tx(d.projectName)}</p>
              <p className="text-[13px] text-steel"><bdi>{d.id}</bdi></p>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  )
}

export function Meter({ label, used, total }: { label: string; used: number; total: number }) {
  return (
    <div className="mt-4">
      <div className="mb-1.5 flex justify-between text-sm"><span>{label}</span><span className="tabular-nums text-steel"><bdi>{used} / {total}</bdi></span></div>
      <div className="h-1.5 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-brand2" style={{ width: `${Math.min(100, (used / total) * 100)}%` }} /></div>
    </div>
  )
}

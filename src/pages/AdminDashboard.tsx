import { Building2, Palette, Pencil, Plus, RefreshCw, Send, Shapes } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageTitle } from '../components/layout/AppShell'
import { Button, Card, cx, Field, Logo, previewSrc, Segmented, toast } from '../components/layout/ui'
import { MaterialSwatch } from '../components/materials/MaterialSwatch'
import { MaterialModal } from '../components/modals/MaterialModal'
import { LIMITS } from '../data/cabinModels'
import { CATEGORIES } from '../data/materials'
import type { CategoryId, Material, Subscription } from '../types'
import { formatAgo, formatDate, useLang } from '../utils/i18n'
import { app, STATUSES, updateCompany } from '../utils/storage'
import { Meter, PLANS } from './Dashboard'
import { StatusSelect } from './FactoryOrders'

export function AdminOverview() {
  const { L, tx, lang } = useLang()
  const { orders, companies, materials, activities } = app.use((s) => s)
  const open = orders.filter((o) => o.status === 'submitted' || o.status === 'review')
  const max = Math.max(1, ...STATUSES.map((s) => orders.filter((o) => o.status === s.id).length))
  const icons = { order: Send, status: RefreshCw, material: Palette, company: Building2, design: Shapes }
  const top: [number, string, string][] = [
    [open.length, L('Orders waiting for the factory', 'طلبات بانتظار المصنع'), '/factory/orders'],
    [orders.filter((o) => o.status === 'production').length, L('In production', 'قيد التصنيع'), '/factory/orders?status=production'],
    [companies.length, L('Registered companies', 'الشركات المسجلة'), '/factory/companies'],
    [materials.filter((m) => m.available).length, L('Available materials', 'المواد المتاحة'), '/factory/materials'],
  ]
  return (
    <div className="space-y-6">
      <h1 className="text-2xl sm:text-[28px]">{L('Factory overview', 'نظرة عامة على المصنع')}</h1>
      <div className="grid grid-cols-2 divide-line overflow-hidden rounded-2xl border border-line bg-white lg:grid-cols-4 lg:divide-x rtl:lg:divide-x-reverse">
        {top.map(([n, l, to]) => <Link key={l} to={to} className="p-5 transition hover:bg-mist sm:p-6"><span className="block font-display text-4xl font-medium">{n}</span><span className="mt-1 block text-sm text-steel">{l}</span></Link>)}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card title={L('Needs a decision', 'تحتاج إلى قرار')} action={<Link to="/factory/orders" className="text-sm font-medium hover:underline">{L('All orders', 'كل الطلبات')}</Link>}>
          {open.length === 0 && <p className="py-10 text-center text-steel">{L('Every order has been reviewed.', 'تمت مراجعة جميع الطلبات.')}</p>}
          <ul className="divide-y divide-line">
            {open.slice(0, 6).map((o) => (
              <li key={o.id} className="flex flex-wrap items-center gap-4 py-3">
                <img src={previewSrc(o.preview)} alt="" className="h-16 w-[52px] rounded-md bg-canvas object-cover" />
                <div className="min-w-40 flex-1"><p className="font-medium">{tx(o.projectName)}</p><p className="text-sm text-steel">{tx(companies.find((c) => c.id === o.companyId)!.name)} · {formatAgo(o.createdAt, lang)}</p></div>
                <StatusSelect order={o} />
              </li>
            ))}
          </ul>
        </Card>
        <div className="space-y-6">
          <Card title={L('Orders by status', 'الطلبات حسب الحالة')}>
            <ul className="space-y-3">
              {STATUSES.map((s) => { const n = orders.filter((o) => o.status === s.id).length; return (
                <li key={s.id}><Link to={`/factory/orders?status=${s.id}`} className="group grid grid-cols-[96px_1fr_24px] items-center gap-3 text-sm"><span className="group-hover:underline">{tx(s.name)}</span><span className="h-2.5 rounded-full bg-mist"><span className="block h-full rounded-full transition-all duration-500" style={{ width: `${(n / max) * 100}%`, background: s.color }} /></span><span className="text-end font-medium tabular-nums">{n}</span></Link></li>
              ) })}
            </ul>
          </Card>
          <Card title={L('Recent activity', 'النشاط الأخير')}>
            <ul className="space-y-4">
              {activities.slice(0, 6).map((a) => { const Icon = icons[a.kind]; return (
                <li key={a.id} className="flex gap-3"><Icon size={17} className="mt-0.5 shrink-0 text-gilt" /><span className="text-sm leading-snug">{a.text[lang]}<span className="mt-0.5 block text-[13px] text-steel">{formatAgo(a.at, lang)}</span></span></li>
              ) })}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  )
}

export function AdminCompanies() {
  const { L, tx } = useLang()
  const { companies, designs, orders } = app.use((s) => s)
  return (
    <>
      <PageTitle title={L('Registered companies', 'الشركات المسجلة')} sub={L('Fictional subscribers used for the demonstration.', 'مشتركون خياليون لأغراض العرض.')} />
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {companies.map((c) => (
          <Card key={c.id} className="overflow-hidden !p-0">
            <div className="flex items-center gap-4 p-6" style={{ background: c.primary, color: '#fff' }}><Logo company={c} size={38} color={c.secondary} /><div><h2 className="text-lg">{tx(c.name)}</h2><p className="text-sm opacity-75">{tx(c.city)}</p></div></div>
            <dl className="grid grid-cols-3 gap-2 p-6 text-center">
              {[[designs.filter((d) => d.companyId === c.id).length, L('Projects', 'المشاريع')], [orders.filter((o) => o.companyId === c.id).length, L('Orders', 'الطلبات')], [c.subscription.seatsUsed, L('Users', 'المستخدمون')]].map(([n, l]) => <div key={l} className="flex flex-col-reverse"><dt className="text-sm text-steel">{l}</dt><dd className="font-display text-2xl font-medium">{n}</dd></div>)}
            </dl>
            <div className="border-t border-line px-6 py-3.5"><Link to={`/workspace/${c.slug}`} className="text-sm font-medium hover:underline">{L('Open workspace', 'فتح مساحة العمل')}</Link></div>
          </Card>
        ))}
      </div>
    </>
  )
}

export function AdminMaterials() {
  const { L, tx } = useLang()
  const materials = app.use((s) => s.materials)
  const [category, setCategory] = useState<CategoryId | 'all'>('all')
  const [editing, setEditing] = useState<Material | null | undefined>()
  const shown = materials.filter((m) => category === 'all' || m.category === category)
  return (
    <>
      <PageTitle title={L('Material library', 'مكتبة المواد')} sub={L('Added or edited materials appear in every company’s configurator straight away.', 'تظهر المواد المضافة أو المعدلة فوراً في المصمم لدى جميع الشركات.')} action={<Button variant="primary" onClick={() => setEditing(null)}><Plus size={18} />{L('Add material', 'إضافة مادة')}</Button>} />
      <div className="thin-scroll mb-5 overflow-x-auto"><Segmented className="w-max" label={L('Category', 'الفئة')} value={category} onChange={setCategory} options={[{ id: 'all', name: L('All', 'الكل') }, ...CATEGORIES.map((c) => ({ id: c.id, name: tx(c.name) }))]} /></div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {shown.map((m) => (
          <button key={m.id} type="button" onClick={() => setEditing(m)} className={cx('group overflow-hidden rounded-xl border border-line bg-white text-start transition hover:-translate-y-0.5 hover:shadow-soft', !m.available && 'opacity-55')}>
            <MaterialSwatch material={m} className="h-28 w-full" />
            <span className="flex items-start justify-between gap-2 p-3.5"><span><span className="block text-sm font-medium leading-snug">{tx(m.name)}</span><span className="text-[13px] text-steel"><bdi>{m.id}</bdi> · {m.available ? tx(CATEGORIES.find((c) => c.id === m.category)!.name) : L('Hidden', 'مخفية')}</span></span><Pencil size={15} className="mt-0.5 shrink-0 text-steel opacity-60 group-hover:opacity-100" /></span>
          </button>
        ))}
      </div>
      {editing !== undefined && <MaterialModal material={editing} onClose={() => setEditing(undefined)} />}
    </>
  )
}

export function AdminModels() {
  const { L, tx } = useLang()
  const models = app.use((s) => s.models)
  const designs = app.use((s) => s.designs)
  const toggle = (id: string) => {
    if (models.filter((m) => m.available).length === 1 && models.find((m) => m.id === id)!.available) return toast(L('Keep at least one cabin model available.', 'يجب إبقاء طراز واحد متاح على الأقل.'), true)
    app.set({ models: models.map((m) => (m.id === id ? { ...m, available: !m.available } : m)) })
  }
  return (
    <>
      <PageTitle title={L('Cabin models', 'طرازات الكبائن')} sub={L(`All models: width and depth ${LIMITS.width.min}–${LIMITS.width.max} mm, height ${LIMITS.height.min}–${LIMITS.height.max} mm. Demonstration limits only.`, `جميع الطرازات: العرض والعمق ${LIMITS.width.min}–${LIMITS.width.max} مم، والارتفاع ${LIMITS.height.min}–${LIMITS.height.max} مم. حدود توضيحية فقط.`)} />
      <div className="grid gap-6 md:grid-cols-3">
        {models.map((m) => (
          <Card key={m.id} className="overflow-hidden !p-0">
            <img src={previewSrc(m.id)} alt="" className={cx('aspect-square w-full bg-canvas object-cover transition', !m.available && 'opacity-50 grayscale')} />
            <div className="p-6">
              <h2 className="text-lg">{tx(m.name)}</h2><p className="text-sm text-steel"><bdi>{m.code}</bdi> · {L(`${designs.filter((d) => d.config.modelId === m.id).length} designs`, `${designs.filter((d) => d.config.modelId === m.id).length} تصميم`)}</p>
              <p className="mt-3 text-steel">{tx(m.description)}</p>
              <label className="mt-5 flex items-center gap-2.5 text-sm font-medium"><input type="checkbox" className="size-4 accent-ink" checked={m.available} onChange={() => toggle(m.id)} />{L('Available to companies', 'متاح للشركات')}</label>
            </div>
          </Card>
        ))}
      </div>
    </>
  )
}

export function AdminSubscriptions() {
  const { L, tx, lang } = useLang()
  const { companies, designs } = app.use((s) => s)
  const quotas = { starter: [3, 15], professional: [10, 60], enterprise: [25, 200] }
  const statuses = { active: L('Active', 'نشط'), trial: L('Trial', 'تجريبي'), paused: L('Paused', 'متوقف') }
  return (
    <>
      <PageTitle title={L('Subscriptions', 'الاشتراكات')} sub={L('Plans and limits are illustrative. Pricing is not part of this demo.', 'الباقات والحدود توضيحية، والتسعير ليس جزءاً من هذا العرض.')} />
      <div className="grid gap-6 lg:grid-cols-3">
        {companies.map((c) => {
          const s = c.subscription
          const set = (p: Partial<Subscription>) => { updateCompany(c.id, { subscription: { ...s, ...p } }); toast(L('Subscription updated', 'تم تحديث الاشتراك')) }
          return (
            <Card key={c.id}>
              <div className="mb-5 flex items-center gap-3"><span className="grid size-11 place-items-center rounded-lg" style={{ background: c.primary }}><Logo company={c} size={24} color={c.secondary} /></span><div><h2 className="text-[17px]">{tx(c.name)}</h2><p className="text-sm text-steel">{L('Renews', 'يتجدد')} {formatDate(s.renewsAt, lang)}</p></div></div>
              <div className="grid grid-cols-2 gap-3">
                <Field label={L('Plan', 'الباقة')}><select className="input" value={s.plan} onChange={(e) => { const plan = e.target.value as Subscription['plan']; set({ plan, seats: quotas[plan][0], designQuota: quotas[plan][1], seatsUsed: Math.min(s.seatsUsed, quotas[plan][0]) }) }}>{Object.entries(PLANS).map(([k, v]) => <option key={k} value={k}>{tx(v)}</option>)}</select></Field>
                <Field label={L('Status', 'الحالة')}><select className="input" value={s.status} onChange={(e) => set({ status: e.target.value as Subscription['status'] })}>{Object.entries(statuses).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
              </div>
              <Meter label={L('Team seats', 'مقاعد الفريق')} used={s.seatsUsed} total={s.seats} /><Meter label={L('Designs this year', 'تصاميم هذا العام')} used={designs.filter((d) => d.companyId === c.id).length} total={s.designQuota} />
            </Card>
          )
        })}
      </div>
    </>
  )
}

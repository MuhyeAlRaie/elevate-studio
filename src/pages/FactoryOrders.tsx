import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { accessoryNames } from '../components/configurator/DesignSummary'
import { PageTitle } from '../components/layout/AppShell'
import { Card, cx, Modal, OrderProgress, previewSrc, StatusPill, toast } from '../components/layout/ui'
import { MaterialSwatch } from '../components/materials/MaterialSwatch'
import type { Company, Order, OrderStatus, PartId } from '../types'
import { formatDate, useLang } from '../utils/i18n'
import { app, setOrderStatus, STATUSES } from '../utils/storage'

/** Orders list. Companies follow their own requests; the factory sees all of them and changes status. */
export default function FactoryOrders({ company }: { company?: Company }) {
  const { L, tx, lang } = useLang()
  const orders = app.use((s) => s.orders)
  const companies = app.use((s) => s.companies)
  const [params, setParams] = useSearchParams()
  const status = params.get('status')
  const [open, setOpen] = useState<string | null>(null)
  const admin = !company
  const scope = orders.filter((o) => admin || o.companyId === company.id)
  const shown = scope.filter((o) => !status || o.status === status)
  const selected = orders.find((o) => o.id === open)
  return (
    <>
      <PageTitle title={admin ? L('Factory orders', 'طلبات المصنع') : L('Orders sent to the factory', 'الطلبات المرسلة إلى المصنع')} sub={L('Demo requests only. No manufacturing orders are placed.', 'طلبات تجريبية فقط، ولا يتم إنشاء أوامر تصنيع.')} />
      <div className="thin-scroll mb-5 flex gap-2 overflow-x-auto pb-1">
        {[null, ...STATUSES.map((s) => s.id)].map((id) => {
          const s = STATUSES.find((x) => x.id === id)
          const on = status === id
          return (
            <button key={id ?? 'all'} type="button" aria-pressed={on} onClick={() => setParams(id ? { status: id } : {}, { replace: true })}
              className={cx('flex min-h-10 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm font-medium transition', on ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-steel/50')}>
              {s ? tx(s.name) : L('All orders', 'كل الطلبات')}<span className={cx('tabular-nums', on ? 'text-white/70' : 'text-steel')}>{scope.filter((o) => !id || o.status === id).length}</span>
            </button>
          )
        })}
      </div>
      <Card className="!py-2">
        {shown.length === 0 && <p className="py-14 text-center text-steel">{admin || status ? L('No orders with this status.', 'لا توجد طلبات بهذه الحالة.') : L('No orders yet. Submit a design from the configurator to see it here.', 'لا توجد طلبات بعد. أرسل تصميماً من المصمم ليظهر هنا.')}</p>}
        <ul className="divide-y divide-line">
          {shown.map((o) => (
            <li key={o.id} className="group relative flex flex-wrap items-center gap-x-5 gap-y-3 py-4">
              <img src={previewSrc(o.preview)} alt="" loading="lazy" className="h-20 w-16 shrink-0 rounded-lg bg-canvas object-cover" />
              <div className="min-w-44 flex-1">
                <button type="button" onClick={() => setOpen(o.id)} className="text-start font-medium after:absolute after:inset-0 group-hover:underline">{tx(o.projectName)}</button>
                <p className="text-sm text-steel"><bdi>{o.id}</bdi> · {formatDate(o.createdAt, lang)}</p>
                {admin && <p className="text-sm">{tx(companies.find((c) => c.id === o.companyId)!.name)}</p>}
              </div>
              <div className="w-full sm:w-52">
                <div className="mb-2"><StatusPill status={o.status} /></div><OrderProgress status={o.status} />
              </div>
              {admin && <div className="relative z-[1]"><StatusSelect order={o} /></div>}
            </li>
          ))}
        </ul>
      </Card>
      {selected && <OrderDetail order={selected} admin={admin} onClose={() => setOpen(null)} />}
    </>
  )
}

export function StatusSelect({ order }: { order: Order }) {
  const { L, tx } = useLang()
  return (
    <select aria-label={L(`Status of ${tx(order.projectName)}`, `حالة ${tx(order.projectName)}`)} value={order.status} className="input min-h-10 w-40 py-1.5 text-sm"
      onChange={(e) => { const s = e.target.value as OrderStatus; setOrderStatus(order.id, s); toast(`${order.id}: ${tx(STATUSES.find((x) => x.id === s)!.name)}`) }}>
      {STATUSES.map((s) => <option key={s.id} value={s.id}>{tx(s.name)}</option>)}
    </select>
  )
}

function OrderDetail({ order: o, admin, onClose }: { order: Order; admin: boolean; onClose: () => void }) {
  const { L, tx, lang } = useLang()
  const { companies, materials, models } = app.use((s) => s)
  const parts: [string, PartId][] = [
    [L('Rear wall', 'الجدار الخلفي'), 'wallRear'], [L('Left wall', 'الجدار الأيسر'), 'wallLeft'], [L('Right wall', 'الجدار الأيمن'), 'wallRight'], [L('Doors', 'الأبواب'), 'doors'], [L('Floor', 'الأرضية'), 'floor'],
    [L('Ceiling', 'السقف'), 'ceiling'], [L('Control panel', 'لوحة التحكم'), 'panel'], [L('Handrail', 'الدرابزين'), 'handrail'], [L('Lighting', 'الإضاءة'), 'lighting'],
  ]
  const facts: [string, string][] = [
    [L('Company', 'الشركة'), tx(companies.find((c) => c.id === o.companyId)!.name)], [L('Customer', 'العميل'), tx(o.customer)], [L('Location', 'الموقع'), tx(o.location)],
    [L('Design reference', 'مرجع التصميم'), `${o.designId} / R${o.revision}`], [L('Cabin model', 'طراز الكابينة'), tx(models.find((m) => m.id === o.config.modelId)!.name)],
    [L('Dimensions', 'الأبعاد'), `${o.config.dims.width} × ${o.config.dims.depth} × ${o.config.dims.height} mm`],
  ]
  return (
    <Modal wide title={tx(o.projectName)} subtitle={`${o.id} · ${L('Demo request', 'طلب تجريبي')}`} onClose={onClose}>
      <div className="grid gap-7 md:grid-cols-[250px_1fr]">
        <div>
          <img src={previewSrc(o.preview)} alt="" className="w-full rounded-xl bg-canvas max-md:max-h-72 max-md:object-contain" />
          {admin && <div className="mt-4"><span className="mb-1.5 block text-sm font-medium">{L('Change status', 'تغيير الحالة')}</span><StatusSelect order={o} /></div>}
          <ol className="mt-5 space-y-2.5">
            {STATUSES.map((s) => { const h = o.history.find((x) => x.status === s.id); return (
              <li key={s.id} className={cx('flex items-center gap-2.5 text-sm', !h && 'text-steel/70')}><span className="size-2.5 rounded-full" style={{ background: h ? s.color : 'var(--color-line)' }} /><span className="flex-1">{tx(s.name)}</span>{h && <span className="text-steel">{formatDate(h.at, lang)}</span>}</li>
            ) })}
          </ol>
        </div>
        <div>
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">{facts.map(([k, v]) => <div key={k}><dt className="text-[13px] text-steel">{k}</dt><dd className="font-medium"><bdi>{v}</bdi></dd></div>)}</dl>
          <h3 className="mb-2 mt-6 text-[15px]">{L('Materials', 'المواد')}</h3>
          <ul className="grid gap-x-6 sm:grid-cols-2">
            {parts.map(([name, p]) => { const m = materials.find((x) => x.id === o.config.parts[p].materialId); return (
              <li key={p} className="flex items-center gap-3 border-t border-line py-2">{m && <MaterialSwatch material={m} className="size-9 shrink-0 rounded-md border border-ink/10" />}<span className="text-sm leading-snug"><span className="text-steel">{name}</span><br />{m ? tx(m.name) : ''} <bdi className="text-steel">{m?.id}</bdi></span></li>
            ) })}
          </ul>
          {accessoryNames(o.config, materials, lang).length > 0 && <p className="mt-3 text-sm"><span className="text-steel">{L('Accessories', 'الإكسسوارات')}:</span> {accessoryNames(o.config, materials, lang).join(lang === 'ar' ? '، ' : ', ')}</p>}
          {o.notes && <p className="mt-3 rounded-lg bg-mist p-3 text-sm">{o.notes}</p>}
        </div>
      </div>
    </Modal>
  )
}

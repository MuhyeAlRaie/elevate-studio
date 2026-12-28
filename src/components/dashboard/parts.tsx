import { useNavigate } from 'react-router-dom'
import type { Company, Design } from '../../types'
import { formatDate, useLang } from '../../utils/i18n'
import { app, designStatus, type DesignStatus } from '../../utils/storage'
import { cx, previewSrc } from '../layout/ui'

export function DesignStatusText({ status }: { status: DesignStatus }) {
  const { L } = useLang()
  const map = { active: [L('Active design', 'تصميم نشط'), '#5b6b80'], submitted: [L('Submitted', 'مُرسل'), '#a06a10'], approved: [L('Approved', 'معتمد'), '#23764a'] } as const
  const [name, color] = map[status]
  return <span className="inline-flex items-center gap-2 whitespace-nowrap text-sm"><span className="size-2 rounded-full" style={{ background: color }} />{name}</span>
}

export function Stat({ value, label, onClick }: { value: number; label: string; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} className="rounded-xl bg-white/0 p-4 text-start transition hover:bg-mist">
      <span className="block font-display text-4xl font-medium">{value}</span><span className="mt-1 block text-sm text-steel">{label}</span>
    </button>
  )
}

/** Project rows with preview; the whole row opens the design. */
export function DesignRows({ designs, company, actions }: { designs: Design[]; company: Company; actions?: (d: Design) => React.ReactNode }) {
  const { tx, lang, L } = useLang()
  const orders = app.use((s) => s.orders)
  const models = app.use((s) => s.models)
  const navigate = useNavigate()
  return (
    <ul className="divide-y divide-line">
      {designs.map((d) => (
        <li key={d.id} className="group relative flex items-center gap-4 py-3">
          <img src={previewSrc(d.preview)} alt="" loading="lazy" className="h-16 w-[52px] shrink-0 rounded-md bg-canvas object-cover" />
          <div className="min-w-0 flex-1">
            <button type="button" onClick={() => navigate(`/studio/${company.slug}?design=${d.id}`)} className="text-start font-medium after:absolute after:inset-0 group-hover:underline">{tx(d.projectName)}</button>
            <p className="truncate text-sm text-steel">{[tx(models.find((m) => m.id === d.config.modelId)!.name), tx(d.location)].filter(Boolean).join(lang === 'ar' ? '، ' : ', ')}</p>
          </div>
          <div className="hidden w-32 sm:block"><DesignStatusText status={designStatus(d.id, orders)} /></div>
          <div className="hidden w-40 text-sm text-steel md:block"><bdi>{d.id}</bdi><br />{L('Rev', 'مراجعة')} {d.revision} · {formatDate(d.updatedAt, lang)}</div>
          {actions && <div className={cx('relative z-[1] flex')}>{actions(d)}</div>}
        </li>
      ))}
    </ul>
  )
}

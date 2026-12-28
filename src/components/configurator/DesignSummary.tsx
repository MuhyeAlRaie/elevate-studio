import { FINISHES } from '../../data/materials'
import type { CategoryId, DesignConfig, Material, PartId } from '../../types'
import { editor, selectPart, setCategory, setMode } from '../../utils/editor'
import { useLang } from '../../utils/i18n'
import { app } from '../../utils/storage'
import { cx } from '../layout/ui'
import { MaterialSwatch } from '../materials/MaterialSwatch'

/** Live specification. Selecting a row opens that component. */
export function DesignSummary() {
  const { L, tx, lang } = useLang()
  const materials = app.use((s) => s.materials)
  const models = app.use((s) => s.models)
  const config = editor.use((s) => s.config)
  const category = editor.use((s) => s.category)
  const model = models.find((m) => m.id === config.modelId)!
  const find = (id: string) => materials.find((m) => m.id === id)
  const p = config.parts
  const sameWalls = p.wallRear.materialId === p.wallLeft.materialId && p.wallRear.materialId === p.wallRight.materialId
  const rows: { label: string; part: PartId; category: CategoryId; wall?: boolean }[] = [
    ...(sameWalls ? [{ label: L('Walls', 'الجدران'), part: 'wallRear' as const, category: 'walls' as const }] : [
      { label: L('Rear wall', 'الجدار الخلفي'), part: 'wallRear' as const, category: 'walls' as const, wall: true },
      { label: L('Left wall', 'الجدار الأيسر'), part: 'wallLeft' as const, category: 'walls' as const, wall: true },
      { label: L('Right wall', 'الجدار الأيمن'), part: 'wallRight' as const, category: 'walls' as const, wall: true },
    ]),
    { label: L('Doors', 'الأبواب'), part: 'doors', category: 'doors' },
    { label: L('Floor', 'الأرضية'), part: 'floor', category: 'flooring' },
    { label: L('Ceiling', 'السقف'), part: 'ceiling', category: 'ceiling' },
    { label: L('Control panel', 'لوحة التحكم'), part: 'panel', category: 'panel' },
    { label: L('Handrail', 'الدرابزين'), part: 'handrail', category: 'handrails' },
    { label: L('Lighting', 'الإضاءة'), part: 'lighting', category: 'lighting' },
  ]
  const extras = accessoryNames(config, materials, lang)
  return (
    <div className="p-5">
      <h2 className="text-xl">{L('Design summary', 'ملخص التصميم')}</h2>
      <p className="mt-1 text-sm text-steel">{tx(model.name)} · <bdi>{model.code}</bdi></p>
      <ul className="mt-4 -mx-2">
        {rows.map((r) => {
          const m = find(p[r.part].materialId)
          const f = p[r.part]
          const note = [f.finish !== 'standard' && tx(FINISHES.find((x) => x.id === f.finish)!.name), f.tint && L('tinted', 'ملوّن')].filter(Boolean).join(lang === 'ar' ? '، ' : ', ')
          return (
            <li key={r.part}>
              <button type="button" onClick={() => { if (r.wall) selectPart(r.part); else setCategory(r.category) }}
                className={cx('flex w-full items-center gap-3 rounded-lg px-2 py-2 text-start transition hover:bg-mist', category === r.category && 'bg-mist')}>
                {m && <MaterialSwatch material={m} className="size-10 shrink-0 rounded-md border border-ink/10" />}
                <span className="min-w-0">
                  <span className="block text-[13px] text-steel">{r.label}</span>
                  <span className="block text-sm font-medium leading-snug">{m ? tx(m.name) : L('Unavailable material', 'مادة غير متاحة')}{note && <span className="font-normal text-steel"> ({note})</span>}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <dl className="mt-3 space-y-3 border-t border-line pt-4 text-sm">
        <div><dt className="text-[13px] text-steel">{L('Accessories', 'الإكسسوارات')}</dt><dd className="font-medium">{extras.length ? extras.join(lang === 'ar' ? '، ' : ', ') : L('None', 'لا يوجد')}</dd></div>
        <div>
          <dt className="text-[13px] text-steel">{L('Dimensions (W × D × H)', 'الأبعاد (عرض × عمق × ارتفاع)')}</dt>
          <dd><button type="button" onClick={() => setMode('engineering')} className="font-medium tabular-nums underline decoration-line underline-offset-4 hover:decoration-brand2"><bdi>{config.dims.width} × {config.dims.depth} × {config.dims.height} mm</bdi></button></dd>
        </div>
      </dl>
    </div>
  )
}

export function accessoryNames(config: DesignConfig, materials: Material[], lang: 'en' | 'ar') {
  return materials.filter((m) => m.accessory && config.accessories[m.accessory]).map((m) => (typeof m.name === 'string' ? m.name : m.name[lang]))
}

import { Check } from 'lucide-react'
import { CATEGORIES, FINISHES, TINTS } from '../../data/materials'
import { app } from '../../utils/storage'
import { applyFinish, applyMaterial, applyTint, editor, partsFor, setBrightness, setModel, setWallScope } from '../../utils/editor'
import { useLang } from '../../utils/i18n'
import { cx, Segmented } from '../layout/ui'
import { MaterialSwatch } from './MaterialSwatch'

/** Material cards, finish and colour for the selected category. */
export function MaterialPanel() {
  const { L, tx } = useLang()
  const materials = app.use((s) => s.materials)
  const models = app.use((s) => s.models)
  const { category, wallScope, config } = editor.use((s) => s)
  const title = CATEGORIES.find((c) => c.id === category)!
  const targets = partsFor(category, wallScope)
  const current = targets.length ? config.parts[targets[0]] : null
  const cards = materials.filter((m) => m.category === category && (m.available || targets.some((t) => config.parts[t].materialId === m.id)))
  const isOn = (id: string, accessory?: keyof typeof config.accessories) =>
    accessory ? config.accessories[accessory] : targets.every((t) => config.parts[t].materialId === id)
  const surface = !['lighting', 'accessories', 'panel'].includes(category)

  return (
    <div className="space-y-6 p-5">
      <div>
        <h3 className="mb-2 text-sm font-medium text-steel">{L('Cabin model', 'طراز الكابينة')}</h3>
        <Segmented label={L('Cabin model', 'طراز الكابينة')} value={config.modelId} onChange={setModel}
          options={models.filter((m) => m.available || m.id === config.modelId).map((m) => ({ id: m.id as string, name: tx(m.name).replace(/ Series|السلسلة /, ''), title: tx(m.tagline) }))} />
      </div>

      <div>
        <h2 className="mb-3 text-xl">{tx(title.name)}</h2>
        {category === 'walls' && (
          <Segmented className="mb-4" label={L('Apply to', 'تطبيق على')} value={wallScope} onChange={setWallScope} options={[
            { id: 'all', name: L('All', 'الكل') }, { id: 'wallRear', name: L('Rear', 'الخلفي') },
            { id: 'wallLeft', name: L('Left', 'الأيسر') }, { id: 'wallRight', name: L('Right', 'الأيمن') },
          ]} />
        )}
        <div className="grid grid-cols-2 gap-3">
          {cards.map((m) => {
            const on = isOn(m.id, m.accessory)
            return (
              <button key={m.id} type="button" aria-pressed={on} onClick={() => applyMaterial(m)}
                className={cx('group relative flex flex-col overflow-hidden rounded-xl border bg-white text-start transition duration-200 hover:-translate-y-0.5 hover:shadow-soft', on ? 'border-transparent ring-2 ring-brand2' : 'border-line')}>
                <MaterialSwatch material={m} className="h-[76px] w-full" />
                {on && <span className="absolute end-2 top-2 grid size-6 animate-fade place-items-center rounded-full bg-white text-ink shadow-soft"><Check size={15} strokeWidth={2.5} /></span>}
                <span className="flex flex-1 flex-col px-3 py-2">
                  <span className="text-[13.5px] font-medium leading-snug">{tx(m.name)}</span>
                  <span className="mt-auto pt-0.5 text-xs text-steel"><bdi>{m.id}</bdi>{m.kelvin ? ` · ${m.kelvin} K` : ''}{m.custom ? ` · ${L('Added', 'مضاف')}` : ''}</span>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {surface && current && (
        <>
          <div>
            <h3 className="mb-2 text-sm font-medium">{L('Finish', 'التشطيب')}</h3>
            <Segmented label={L('Finish', 'التشطيب')} value={current.finish} onChange={applyFinish} options={FINISHES.map((f) => ({ id: f.id, name: tx(f.name) }))} />
          </div>
          <div>
            <h3 className="mb-2 text-sm font-medium">{L('Colour tint', 'درجة اللون')}</h3>
            <div className="flex flex-wrap items-center gap-2.5">
              <Tint label={L('No tint', 'بدون')} on={!current.tint} onClick={() => applyTint(null)} color="#fff" none />
              {TINTS.map((t) => <Tint key={t.hex} label={tx(t.name)} on={current.tint === t.hex} onClick={() => applyTint(t.hex)} color={t.hex} />)}
              <label title={L('Custom colour', 'لون مخصص')} className={cx('relative size-9 rounded-full border border-line', current.tint && !TINTS.some((t) => t.hex === current.tint) && 'ring-2 ring-brand2 ring-offset-2')}
                style={{ background: 'conic-gradient(#e07a6b,#e5c56a,#86b97c,#6fa8c9,#9a83c4,#e07a6b)' }}>
                <span className="sr-only">{L('Custom colour', 'لون مخصص')}</span>
                <input type="color" className="absolute inset-0 size-full opacity-0" value={current.tint ?? '#ffffff'} onChange={(e) => applyTint(e.target.value)} />
              </label>
            </div>
          </div>
        </>
      )}
      {category === 'lighting' && (
        <label className="block">
          <span className="mb-1 flex justify-between text-sm font-medium"><span>{L('Brightness', 'شدة الإضاءة')}</span><span className="tabular-nums text-steel">{Math.round(config.brightness * 100)}%</span></span>
          <input type="range" className="slider" min={0.4} max={1.4} step={0.05} value={config.brightness} style={{ ['--fill' as string]: `${(config.brightness - 0.4) * 100}%` }} onChange={(e) => setBrightness(Number(e.target.value))} />
        </label>
      )}
    </div>
  )
}

function Tint({ label, on, onClick, color, none }: { label: string; on: boolean; onClick: () => void; color: string; none?: boolean }) {
  return (
    <button type="button" aria-label={label} title={label} aria-pressed={on} onClick={onClick}
      className={cx('size-9 rounded-full border border-ink/15 transition hover:scale-110', on && 'ring-2 ring-brand2 ring-offset-2')}
      style={{ background: none ? 'linear-gradient(135deg,#fff 46%,#b3352b 47% 53%,#fff 54%)' : color }} />
  )
}

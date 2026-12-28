import { useEffect, useState } from 'react'
import { LIMITS } from '../../data/cabinModels'
import type { Dimensions } from '../../types'
import { editor, setDimension } from '../../utils/editor'
import { useLang } from '../../utils/i18n'
import { TechnicalDrawing } from './TechnicalDrawing'

/** Dimension controls with range validation and a live scale drawing. */
export function EngineeringPanel() {
  const { L } = useLang()
  const dims = editor.use((s) => s.config.dims)
  const area = (dims.width * dims.depth) / 1e6
  return (
    <div className="space-y-6 p-5">
      <div>
        <h2 className="text-xl">{L('Cabin dimensions', 'أبعاد الكابينة')}</h2>
        <p className="mt-2 rounded-lg bg-[#fbf3e2] px-3 py-2 text-[13px] text-[#6b4e17]">{L('Demonstration values only. Not certified manufacturing specifications.', 'قيم توضيحية فقط، وليست مواصفات تصنيع معتمدة.')}</p>
      </div>
      <Axis axis="width" label={L('Width', 'العرض')} value={dims.width} />
      <Axis axis="depth" label={L('Depth', 'العمق')} value={dims.depth} />
      <Axis axis="height" label={L('Height', 'الارتفاع')} value={dims.height} />
      <dl className="grid grid-cols-2 gap-3 border-y border-line py-4 text-sm">
        <div><dt className="text-steel">{L('Floor area', 'مساحة الأرضية')}</dt><dd className="mt-0.5 text-lg font-medium tabular-nums"><bdi>{area.toFixed(2)} m²</bdi></dd></div>
        <div><dt className="text-steel">{L('Interior volume', 'الحجم الداخلي')}</dt><dd className="mt-0.5 text-lg font-medium tabular-nums"><bdi>{(area * dims.height / 1000).toFixed(2)} m³</bdi></dd></div>
      </dl>
      <TechnicalDrawing dims={dims} className="mx-auto w-full max-w-[290px]" />
    </div>
  )
}

function Axis({ axis, label, value }: { axis: keyof Dimensions; label: string; value: number }) {
  const { L } = useLang()
  const { min, max } = LIMITS[axis]
  const [draft, setDraft] = useState(String(value))
  useEffect(() => setDraft(String(value)), [value])
  const n = Number(draft)
  const bad = draft.trim() === '' || !Number.isFinite(n) || n < min || n > max
  const id = `dim-${axis}`
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-medium">{label}</label>
        <span dir="ltr" className="flex items-center gap-1.5 text-sm text-steel">
          <input id={id} inputMode="numeric" aria-invalid={bad} aria-describedby={`${id}-note`} value={draft} className="input min-h-9 w-[84px] py-1 text-end font-medium tabular-nums text-ink"
            onChange={(e) => { setDraft(e.target.value); const v = Number(e.target.value); if (e.target.value.trim() && v >= min && v <= max) setDimension(axis, Math.round(v)) }}
            onBlur={() => { if (bad) setDraft(String(value)) }} />
          mm
        </span>
      </div>
      <input type="range" aria-label={label} className="slider" min={min} max={max} step={10} value={value} style={{ ['--fill' as string]: `${((value - min) / (max - min)) * 100}%` }}
        onChange={(e) => setDimension(axis, Number(e.target.value))} />
      <p id={`${id}-note`} role={bad ? 'alert' : undefined} className={bad ? 'text-[13px] text-[#a32d23]' : 'text-[13px] text-steel'}>
        {bad ? L(`Enter a value from ${min} to ${max} mm.`, `أدخل قيمة من ${min} إلى ${max} مم.`) : <bdi>{min}–{max} mm</bdi>}
      </p>
    </div>
  )
}

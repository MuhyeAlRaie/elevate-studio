import { DoorClosed, Grid2x2, LampCeiling, Lightbulb, RectangleVertical, SquareStack, type LucideIcon } from 'lucide-react'
import { CATEGORIES } from '../../data/materials'
import type { CategoryId } from '../../types'
import { editor, setCategory } from '../../utils/editor'
import { useLang } from '../../utils/i18n'

const RailIcon = (({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M2 9h20M6 9v6M18 9v6M4.5 15h3M16.5 15h3" /></svg>
)) as unknown as LucideIcon
const PanelIcon = (({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="6" y="2" width="12" height="20" rx="2" /><path d="M9.5 6h5M10 11.5h.01M14 11.5h.01M10 15h.01M14 15h.01M10 18.5h.01M14 18.5h.01" /></svg>
)) as unknown as LucideIcon

const ICONS: Record<CategoryId, LucideIcon> = {
  walls: RectangleVertical, doors: DoorClosed, ceiling: LampCeiling, flooring: Grid2x2,
  panel: PanelIcon, handrails: RailIcon, lighting: Lightbulb, accessories: SquareStack,
}

/** Category navigation, styled as the elevator's own push-button panel. */
export function CategoryRail() {
  const { L, tx } = useLang()
  const category = editor.use((s) => s.category)
  return (
    <nav aria-label={L('Components', 'المكونات')} className="cop-plate thin-scroll flex shrink-0 gap-1 overflow-x-auto border-line px-3 py-3 lg:w-[96px] lg:flex-col lg:justify-between lg:gap-0 lg:overflow-y-auto lg:border-e lg:px-0 lg:py-5">
      {CATEGORIES.map((c) => {
        const Icon = ICONS[c.id]
        return (
          <div key={c.id} className="flex w-[72px] shrink-0 flex-col items-center gap-2 lg:w-full">
            <button type="button" aria-label={tx(c.name)} aria-pressed={c.id === category} onClick={() => setCategory(c.id)} className="cop-button mt-1 grid size-11 place-items-center rounded-full text-ink xl:size-12"><Icon size={19} /></button>
            <span className="text-center text-[12.5px] font-medium leading-tight text-ink">{tx(c.short)}</span>
          </div>
        )
      })}
    </nav>
  )
}

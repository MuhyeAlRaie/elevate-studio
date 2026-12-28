import { Box, DoorClosed, DoorOpen, Eye, Fullscreen, Grid2x2, Grip, LampCeiling, Minimize, PanelTopDashed, ScanLine, Shrink } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Company, PartId } from '../../types'
import { CabinCanvas } from '../../three/CabinCanvas'
import { CameraRig } from '../../three/CameraRig'
import { DimensionLines } from '../../three/DimensionLines'
import { metres } from '../../three/geometry'
import { textureState } from '../../three/materialFactory'
import { editor, selectPart, setView, type ViewId } from '../../utils/editor'
import { useLang } from '../../utils/i18n'
import { app } from '../../utils/storage'
import { cx, IconButton } from '../layout/ui'

export function Viewport({ company }: { company: Company }) {
  const { L, tx } = useLang()
  const materials = app.use((s) => s.materials)
  const { config, view, mode, doorsOpen, showFront, flash } = editor.use((s) => s)
  const pending = textureState.use((s) => s.pending)
  const [ready, setReady] = useState(false)
  const [hover, setHover] = useState<PartId | null>(null)
  const [touched, setTouched] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const [full, setFull] = useState(false)
  const { W, D, H } = metres(config.dims)

  useEffect(() => {
    const on = () => { if (!document.fullscreenElement) setFull(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setFull(false) }
    document.addEventListener('fullscreenchange', on); window.addEventListener('keydown', esc)
    return () => { document.removeEventListener('fullscreenchange', on); window.removeEventListener('keydown', esc) }
  }, [])
  const toggleFull = () => {
    if (full) { setFull(false); if (document.fullscreenElement) void document.exitFullscreen() }
    // iPhones cannot make an element fullscreen; the fixed overlay still fills the window.
    else { setFull(true); void box.current?.requestFullscreen?.().catch(() => {}) }
  }

  const partName: Record<PartId, string> = {
    wallRear: L('Rear wall', 'الجدار الخلفي'), wallLeft: L('Left wall', 'الجدار الأيسر'), wallRight: L('Right wall', 'الجدار الأيمن'),
    doors: L('Doors', 'الأبواب'), ceiling: L('Ceiling', 'السقف'), floor: L('Floor', 'الأرضية'), panel: L('Control panel', 'لوحة التحكم'),
    handrail: L('Handrail', 'الدرابزين'), lighting: L('Lighting', 'الإضاءة'),
  }
  const hovered = hover && materials.find((m) => m.id === config.parts[hover].materialId)
  const views: { id: ViewId; label: string; icon: typeof Eye }[] = [
    { id: 'interior', label: L('Whole cabin', 'الكابينة كاملة'), icon: Shrink },
    { id: 'inside', label: L('Stand inside', 'من الداخل'), icon: Eye },
    { id: 'entrance', label: L('Lobby entrance', 'مدخل الردهة'), icon: PanelTopDashed },
    { id: 'exit', label: L('Facing the doors', 'باتجاه الأبواب'), icon: ScanLine },
    { id: 'panel', label: L('Control panel', 'لوحة التحكم'), icon: Grip },
    { id: 'ceiling', label: L('Ceiling', 'السقف'), icon: LampCeiling },
    { id: 'floor', label: L('Floor', 'الأرضية'), icon: Grid2x2 },
    { id: 'iso', label: L('Section view', 'مقطع مجسم'), icon: Box },
  ]
  const doorsVisible = showFront || view.id === 'exit' || view.id === 'inside'

  return (
    <div ref={box} onPointerDown={() => setTouched(true)}
      className={cx('relative size-full overflow-hidden bg-canvas', full && 'fixed inset-0 z-50', hover && 'cursor-pointer')}>
      <CabinCanvas config={config} materials={materials} company={company} doorsOpen={doorsOpen} flash={flash}
        onSelect={selectPart} onHover={setHover} onReady={() => setReady(true)} className="touch-none">
        <CameraRig view={view} W={W} D={D} H={H} showFront={showFront} />
        {mode === 'engineering' && <DimensionLines W={W} D={D} H={H} />}
      </CabinCanvas>

      {(!ready || pending > 0) && (
        <div className="pointer-events-none absolute inset-0 grid animate-fade place-items-center bg-canvas/70">
          <div className="flex flex-col items-center gap-3 text-sm text-steel">
            <span className="relative block h-12 w-10 overflow-hidden border-2 border-steel/60"><span className="absolute inset-y-0 start-0 w-1/2 animate-pulse border-e border-steel/60 bg-steel/20" /></span>
            {L('Preparing the cabin…', 'جارٍ تجهيز الكابينة…')}
          </div>
        </div>
      )}

      <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
        <div className="flex max-w-full overflow-x-auto rounded-xl bg-white/92 p-1 shadow-soft backdrop-blur md:overflow-visible" role="group" aria-label={L('Camera views', 'زوايا الكاميرا')}>
          {views.map((v) => <IconButton key={v.id} label={v.label} active={view.id === v.id} onClick={() => setView(v.id)}><v.icon size={18} /></IconButton>)}
        </div>
        <div className="flex rounded-xl bg-white/92 p-1 shadow-soft backdrop-blur">
          <IconButton label={full ? L('Exit fullscreen', 'إنهاء ملء الشاشة') : L('Fullscreen', 'ملء الشاشة')} onClick={toggleFull}>{full ? <Minimize size={18} /> : <Fullscreen size={18} />}</IconButton>
        </div>
      </div>

      {doorsVisible && (
        <button type="button" onClick={() => editor.set({ doorsOpen: !doorsOpen })}
          className="absolute bottom-5 start-1/2 flex min-h-11 -translate-x-1/2 animate-rise items-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-white shadow-lift transition hover:bg-black rtl:translate-x-1/2">
          {doorsOpen ? <DoorClosed size={18} /> : <DoorOpen size={18} />}{doorsOpen ? L('Close doors', 'إغلاق الأبواب') : L('Open doors', 'فتح الأبواب')}
        </button>
      )}
      {!doorsVisible && (hovered
        ? <Chip><b className="font-medium">{partName[hover!]}</b> · {tx(hovered.name)}</Chip>
        : !touched && <Chip>{L('Drag to rotate, scroll to zoom, click a component to edit it', 'اسحب للتدوير، مرّر للتكبير، واضغط على أي مكوّن لتعديله')}</Chip>)}
    </div>
  )
}

const Chip = ({ children }: { children: React.ReactNode }) => (
  <div className="pointer-events-none absolute inset-x-0 bottom-5 flex justify-center px-4"><span className="animate-fade rounded-full bg-white/94 px-4 py-2 text-center text-[13.5px] shadow-soft">{children}</span></div>
)

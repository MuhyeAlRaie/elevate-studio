import { AlertTriangle, CheckCircle2, X } from 'lucide-react'
import { useEffect, useRef, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react'
import { STATUSES, statusOf } from '../../utils/storage'
import type { Company, OrderStatus } from '../../types'
import { createStore } from '../../utils/createStore'
import { useLang } from '../../utils/i18n'
import { inkOn, LOGO_PATHS } from '../../utils/logo'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

export const brandVars = (c: Pick<Company, 'primary' | 'secondary'>) =>
  ({ '--brand': c.primary, '--brand-ink': inkOn(c.primary), '--brand2': c.secondary }) as CSSProperties

type Variant = 'primary' | 'secondary' | 'ghost' | 'gold'
const VARIANTS: Record<Variant, string> = {
  primary: 'bg-brand text-brand-ink hover:brightness-125 shadow-soft',
  secondary: 'bg-white text-ink border border-line hover:border-steel/50 hover:bg-mist',
  ghost: 'text-ink hover:bg-ink/6',
  gold: 'bg-champagne text-ink hover:brightness-105 shadow-soft',
}
export const buttonClass = (variant: Variant = 'secondary', extra?: string) =>
  cx('inline-flex min-h-10 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3.5 text-sm font-medium transition [&_svg]:shrink-0 disabled:opacity-40 disabled:pointer-events-none', VARIANTS[variant], extra)

export function Button({ variant, className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type="button" className={buttonClass(variant, className)} {...props} />
}

/** Icon-only button with a tooltip that also serves as its accessible name. */
export function IconButton({ label, children, active, side = 'bottom', className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; active?: boolean; side?: 'bottom' | 'top' }) {
  return (
    <button type="button" aria-label={label} aria-pressed={active} {...props}
      className={cx('group relative grid size-10 shrink-0 place-items-center rounded-lg transition disabled:opacity-35', active ? 'bg-brand text-brand-ink' : 'hover:bg-ink/7', className)}>
      {children}
      <span role="presentation" className={cx('pointer-events-none absolute start-1/2 z-40 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-ink px-2 py-1 text-xs font-normal text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100 rtl:translate-x-1/2 md:block', side === 'bottom' ? 'top-full mt-1.5' : 'bottom-full mb-1.5')}>{label}</span>
    </button>
  )
}

export function Segmented<T extends string>({ value, options, onChange, label, className }: {
  value: T; options: { id: T; name: ReactNode; title?: string }[]; onChange: (v: T) => void; label: string; className?: string
}) {
  return (
    <div role="group" aria-label={label} className={cx('flex rounded-lg bg-ink/7 p-1', className)}>
      {options.map((o) => (
        <button key={o.id} type="button" title={o.title} aria-pressed={o.id === value} onClick={() => onChange(o.id)}
          className={cx('min-h-8 flex-1 whitespace-nowrap rounded-md px-2.5 text-[13px] font-medium transition', o.id === value ? 'bg-white text-ink shadow-soft' : 'text-steel hover:text-ink')}>
          {o.name}
        </button>
      ))}
    </div>
  )
}

export function Logo({ company, size = 32, color = 'currentColor' }: { company: Pick<Company, 'logoShape' | 'logoImage'>; size?: number; color?: string }) {
  if (company.logoImage) return <img src={company.logoImage} alt="" style={{ width: size, height: size }} className="shrink-0 rounded object-contain" />
  return <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden className="shrink-0"><path d={LOGO_PATHS[company.logoShape]} fill={color} fillRule="evenodd" /></svg>
}

export function StudioMark({ className }: { className?: string }) {
  return (
    <span dir="ltr" className={cx('inline-flex items-center gap-2.5 font-display text-[15px] font-medium tracking-wide', className)}>
      <svg viewBox="0 0 22 24" width="20" height="22" aria-hidden><path d="M1 1h20v22H1z" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M11 1v22" stroke="var(--color-champagne)" strokeWidth="2" /></svg>
      ELEVATE STUDIO
    </span>
  )
}

export function LanguageSwitch({ className }: { className?: string }) {
  const { lang, setLang } = useLang()
  return (
    <button type="button" onClick={() => setLang(lang === 'en' ? 'ar' : 'en')} lang={lang === 'en' ? 'ar' : 'en'}
      className={cx('min-h-10 rounded-lg px-3 text-sm font-medium transition hover:bg-current/10', className)}>
      {lang === 'en' ? 'العربية' : 'English'}
    </button>
  )
}

export function StatusPill({ status }: { status: OrderStatus }) {
  const { tx } = useLang()
  const s = statusOf(status)
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[13px] font-medium" style={{ color: s.color, background: `${s.color}16` }}>
      <span className="size-1.5 rounded-full" style={{ background: s.color }} />{tx(s.name)}
    </span>
  )
}

/** Five-step progress bar for a factory order. */
export function OrderProgress({ status }: { status: OrderStatus }) {
  const at = STATUSES.findIndex((s) => s.id === status)
  return <div className="flex gap-1" aria-hidden>{STATUSES.map((s, i) => <span key={s.id} className="h-1 flex-1 rounded-full" style={{ background: i <= at ? STATUSES[at].color : 'var(--color-line)' }} />)}</div>
}

export function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block cursor-default">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-[13px] text-[#a32d23]">{error}</span> : hint && <span className="mt-1 block text-[13px] text-steel">{hint}</span>}
    </label>
  )
}

export function Modal({ title, subtitle, onClose, children, wide }: { title: string; subtitle?: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const { L } = useLang()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); return () => d?.close() }, [])
  return (
    <dialog ref={ref} onCancel={(e) => { e.preventDefault(); onClose() }} onMouseDown={(e) => { if (e.target === ref.current) onClose() }}
      className={cx('thin-scroll m-auto max-h-[92dvh] w-[calc(100vw-24px)] overflow-y-auto rounded-2xl bg-white p-0 text-ink shadow-lift backdrop:bg-ink/45 backdrop:backdrop-blur-[2px]', wide ? 'max-w-4xl' : 'max-w-xl')}>
      <div className="animate-rise p-6 sm:p-8">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div><h2 className="text-xl">{title}</h2>{subtitle && <p className="mt-1.5 max-w-prose text-steel">{subtitle}</p>}</div>
          <IconButton label={L('Close', 'إغلاق')} onClick={onClose} className="-me-2 -mt-2"><X size={19} /></IconButton>
        </div>
        {children}
      </div>
    </dialog>
  )
}

const toasts = createStore<{ list: { id: number; text: string; bad?: boolean }[] }>({ list: [] })
export function toast(text: string, bad = false) {
  const id = Date.now() + Math.random()
  toasts.set((s) => ({ list: [...s.list, { id, text, bad }].slice(-3) }))
  setTimeout(() => toasts.set((s) => ({ list: s.list.filter((t) => t.id !== id) })), 3600)
}
export function Toaster() {
  const list = toasts.use((s) => s.list)
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex flex-col items-center gap-2 px-4">
      {list.map((t) => (
        <div key={t.id} className="flex animate-rise items-center gap-2.5 rounded-xl bg-ink px-4 py-3 text-sm text-white shadow-lift">
          {t.bad ? <AlertTriangle size={18} className="text-[#ffb4a8]" /> : <CheckCircle2 size={18} className="text-champagne" />}{t.text}
        </div>
      ))}
    </div>
  )
}

export const previewSrc = (p: string) => (p.startsWith('data:') ? p : `${import.meta.env.BASE_URL}previews/${p}.webp`)

export function Card({ title, action, children, className }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cx('rounded-2xl border border-line bg-white p-5 sm:p-6', className)}>
      {title && <div className="mb-4 flex min-h-8 items-center justify-between gap-3"><h2 className="text-[17px]">{title}</h2>{action}</div>}
      {children}
    </section>
  )
}

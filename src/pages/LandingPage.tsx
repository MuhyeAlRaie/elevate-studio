import { ArrowRight, FileText, Ruler } from 'lucide-react'
import { lazy, Suspense, useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { TechnicalDrawing } from '../components/configurator/TechnicalDrawing'
import { brandVars, buttonClass, cx, LanguageSwitch, Logo, previewSrc, StudioMark } from '../components/layout/ui'
import { MaterialSwatch } from '../components/materials/MaterialSwatch'
import { LOOKS } from '../data/cabinModels'
import { FACTORY } from '../data/companies'
import { useLang } from '../utils/i18n'
import { inkOn } from '../utils/logo'
import { app } from '../utils/storage'

const HeroCabin = lazy(() => import('../components/dashboard/HeroCabin'))
const HERO_LOOKS = ['tower', 'luxury', 'hotel', 'clinic'] as const

export default function LandingPage() {
  const { L, tx } = useLang()
  const companies = app.use((s) => s.companies)
  const materials = app.use((s) => s.materials)
  const [look, setLook] = useState<(typeof HERO_LOOKS)[number]>('tower')
  const [ready, setReady] = useState(false)
  const onReady = useCallback(() => setReady(true), [])
  const start = `/studio/${companies[0].slug}?new=1`
  const lookNames = { tower: L('Black marble', 'رخام أسود'), luxury: L('White marble', 'رخام أبيض'), hotel: L('Dark oak', 'بلوط داكن'), clinic: L('Brushed steel', 'ستيل مصقول') }
  const lookSwatch = { tower: 'WL-201', luxury: 'WL-202', hotel: 'WL-301', clinic: 'WL-101' }
  const find = (id: string) => materials.find((m) => m.id === id)!

  const steps: [string, string][] = [
    [L('Choose a cabin', 'اختر الكابينة'), L('Start from the Modern, Luxury or Classic series.', 'ابدأ من السلسلة الحديثة أو الفاخرة أو الكلاسيكية.')],
    [L('Select materials', 'اختر المواد'), L('Change each wall, door, floor and fitting on the 3D model.', 'غيّر كل جدار وباب وأرضية وملحق على النموذج ثلاثي الأبعاد.')],
    [L('Set dimensions', 'حدّد الأبعاد'), L('Adjust width, depth and height within the allowed range.', 'اضبط العرض والعمق والارتفاع ضمن النطاق المسموح.')],
    [L('Save and share', 'احفظ وشارك'), L('Download a PDF specification for the customer.', 'نزّل مواصفات PDF لتقديمها إلى العميل.')],
    [L('Submit to factory', 'أرسل إلى المصنع'), L('Send the design as a request and follow its status.', 'أرسل التصميم كطلب وتابع حالته.')],
  ]

  return (
    <div className="bg-white">
      <section className="relative overflow-hidden bg-[#d5d8db] lg:h-[100dvh] lg:min-h-[680px]">
        <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-5 py-4 sm:px-10">
          <StudioMark />
          <div className="flex items-center gap-1">
            <LanguageSwitch />
            <Link to={`/workspace/${companies[0].slug}`} className={buttonClass('ghost', 'max-sm:hidden')}>{L('Company workspace', 'مساحة الشركة')}</Link>
            <Link to="/factory" className={buttonClass('ghost', 'max-sm:hidden')}>{L('Factory admin', 'إدارة المصنع')}</Link>
          </div>
        </div>

        <div className="relative z-[5] px-5 pb-2 pt-28 sm:px-10 lg:pointer-events-none lg:absolute lg:inset-y-0 lg:start-0 lg:flex lg:w-[52%] lg:flex-col lg:justify-center lg:pb-0 lg:pt-16 xl:ps-24">
          <div className="lg:pointer-events-auto">
            <h1 className="max-w-[12ch] text-[clamp(2.4rem,5.2vw,4.9rem)] font-medium leading-[1.06] tracking-[-0.02em] rtl:leading-[1.25] rtl:tracking-normal">{L('Design. Customize. Visualize.', 'صمّم. خصّص. شاهد.').split(' ').map((w) => <span key={w} className="block">{w} </span>)}</h1>
            <p className="mt-6 max-w-[42ch] text-lg text-ink/80">{L('A next-generation elevator cabin configuration experience powered by Al Abjal Elevators.', 'تجربة من الجيل الجديد لتصميم كبائن المصاعد، بدعم من الأبجل للمصاعد.')}</p>
            <Link to={start} className="group mt-9 inline-flex items-center gap-5 rounded-full pe-4 font-display text-lg font-medium">
              <span className="cop-button grid size-16 place-items-center rounded-full" aria-current="step"><ArrowRight size={24} className="transition group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" /></span>
              {L('Start designing', 'ابدأ التصميم')}
            </Link>
            <div className="mt-12">
              <p className="mb-3 text-sm font-medium">{L('Change this cabin', 'غيّر هذه الكابينة')}</p>
              <div className="flex flex-wrap gap-2.5">
                {HERO_LOOKS.map((k) => (
                  <button key={k} type="button" aria-pressed={look === k} onClick={() => setLook(k)} className={cx('flex items-center gap-2.5 rounded-full bg-white/70 py-1.5 pe-4 ps-1.5 text-sm transition hover:bg-white', look === k && 'bg-white ring-2 ring-champagne')}>
                    <MaterialSwatch material={find(lookSwatch[k])} className="size-8 rounded-full" />{lookNames[k]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="relative h-[68dvh] lg:absolute lg:inset-0 lg:h-auto">
          <img src={previewSrc('tower-lobby')} alt="" className={cx('absolute inset-0 size-full object-cover transition-opacity duration-500 lg:hidden', ready && 'opacity-0')} />
          <div className={cx('absolute inset-0 transition-opacity duration-700', !ready && 'opacity-0')}><Suspense fallback={null}><HeroCabin config={LOOKS[look]} onReady={onReady} /></Suspense></div>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 py-20 sm:px-10 lg:py-28">
        <div className="grid items-center gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
          <img src={previewSrc('tower-inside')} loading="lazy" alt={L('Cabin interior with black marble and champagne gold walls', 'كابينة بجدران من الرخام الأسود والذهبي الشامبين')} className="aspect-[4/3] w-full rounded-2xl bg-canvas object-cover" />
          <div>
            <h2 className="text-3xl lg:text-4xl">{L('See every surface before it is made', 'شاهد كل سطح قبل تصنيعه')}</h2>
            <p className="mt-4 max-w-prose text-lg text-steel">{L('Walk into the cabin, turn around, and look closely. Metal reflects the floor, marble keeps its true scale, and each change appears at once.', 'ادخل إلى الكابينة وتجوّل فيها وتأمل التفاصيل. يعكس المعدن لون الأرضية، ويحتفظ الرخام بمقياسه الحقيقي، ويظهر كل تغيير فوراً.')}</p>
            <ul className="mt-8 grid grid-cols-4 gap-3 sm:grid-cols-7 lg:grid-cols-4 xl:grid-cols-7">
              {materials.filter((m) => m.category === 'walls' && !m.custom).slice(0, 7).map((m) => (
                <li key={m.id}><MaterialSwatch material={m} className="aspect-[3/5] w-full rounded-lg border border-ink/10" /><span className="mt-1.5 block text-xs leading-tight text-steel">{tx(m.name)}</span></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-mist">
        <div className="mx-auto grid max-w-[1280px] gap-6 px-5 py-20 sm:px-10 lg:grid-cols-2 lg:py-28">
          <article className="flex gap-6 overflow-hidden rounded-2xl bg-white p-7 sm:p-9">
            <div className="flex-1">
              <Ruler size={26} strokeWidth={1.6} className="text-gilt" />
              <h3 className="mt-5 text-2xl">{L('Dimensions that move the model', 'أبعاد تغيّر النموذج مباشرة')}</h3>
              <p className="mt-3 text-steel">{L('Engineering mode resizes the cabin in millimetres and redraws the plan and elevation as you go. Values are for demonstration.', 'يغيّر الوضع الهندسي مقاس الكابينة بالمليمتر ويعيد رسم المسقط والواجهة فوراً. القيم لأغراض العرض.')}</p>
            </div>
            <TechnicalDrawing dims={LOOKS.tower.dims} className="w-[42%] max-w-[190px] shrink-0 self-center" />
          </article>
          <article className="flex gap-6 overflow-hidden rounded-2xl bg-white p-7 sm:p-9">
            <div className="flex-1">
              <FileText size={26} strokeWidth={1.6} className="text-gilt" />
              <h3 className="mt-5 text-2xl">{L('A specification ready to hand over', 'مواصفات جاهزة للتسليم')}</h3>
              <p className="mt-3 text-steel">{L('One button turns the design into a PDF with renders, material IDs, drawings and revision, in English or Arabic.', 'بضغطة واحدة يتحول التصميم إلى ملف PDF يضم الصور وأرقام المواد والرسومات ورقم المراجعة، بالعربية أو الإنجليزية.')}</p>
            </div>
            <div aria-hidden className="relative -mb-16 w-[38%] max-w-[180px] shrink-0 self-end rounded-t-md bg-white p-3 shadow-lift">
              <div className="mb-2 flex items-center gap-1.5 border-b border-line pb-2"><Logo company={companies[0]} size={13} color={companies[0].primary} /><span className="h-1 w-12 rounded bg-ink/70" /></div>
              <span className="mb-2 block h-1.5 w-20 rounded bg-ink" />
              <img src={previewSrc('tower')} alt="" className="w-full rounded-sm" />
              {[70, 88, 62, 80].map((w) => <span key={w} className="mt-2 block h-1 rounded bg-line" style={{ width: `${w}%` }} />)}
            </div>
          </article>
          <article className="rounded-2xl bg-white p-7 sm:p-9 lg:col-span-2">
            <h3 className="text-2xl">{L('Each elevator company sees its own brand', 'كل شركة مصاعد ترى هويتها الخاصة')}</h3>
            <p className="mt-3 max-w-prose text-steel">{L('Logo, colours and a dedicated designer link for every subscriber. Open one to see the same platform change identity.', 'شعار وألوان ورابط مصمم خاص لكل مشترك. افتح أياً منها لترى المنصة نفسها بهوية مختلفة.')}</p>
            <div className="mt-7 grid gap-4 md:grid-cols-3">
              {companies.map((c) => (
                <Link key={c.id} to={`/workspace/${c.slug}`} style={{ ...brandVars(c), color: inkOn(c.primary) }} className="group flex items-center gap-4 rounded-xl bg-brand p-5 transition hover:-translate-y-0.5 hover:shadow-lift">
                  <Logo company={c} size={38} color={c.secondary} /><span className="flex-1 font-display text-[17px] font-medium">{tx(c.name)}</span><ArrowRight size={18} className="opacity-60 transition group-hover:opacity-100 rtl:-scale-x-100" />
                </Link>
              ))}
            </div>
          </article>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-5 py-20 sm:px-10 lg:py-28">
        <h2 className="text-3xl lg:text-4xl">{L('How it works', 'كيف يعمل')}</h2>
        <ol className="relative mt-12 grid gap-9 md:grid-cols-5 md:gap-6">
          <span aria-hidden className="absolute inset-y-4 start-[27px] w-px bg-line md:inset-x-0 md:inset-y-auto md:start-0 md:top-7 md:h-px md:w-full" />
          {steps.map(([t, d], i) => (
            <li key={t} className="relative flex gap-5 md:block">
              <span className="cop-button grid size-14 shrink-0 place-items-center rounded-full font-display text-xl font-medium" aria-current={i === 0 ? 'step' : undefined}>{i + 1}</span>
              <div><h3 className="text-lg md:mt-5">{t}</h3><p className="mt-1.5 text-steel">{d}</p></div>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid bg-ink text-white lg:grid-cols-2">
        <img src={previewSrc('tower-ceiling')} loading="lazy" alt={L('Decorative cabin ceiling with a geometric lattice', 'سقف كابينة زخرفي بنقش هندسي')} className="h-72 w-full object-cover lg:h-full" />
        <div className="px-5 py-16 sm:px-10 lg:px-16 lg:py-28">
          <h2 className="text-3xl lg:text-4xl">{tx(FACTORY.name)}</h2>
          <p className="mt-2 text-champagne">{tx(FACTORY.city)}</p>
          <p className="mt-6 max-w-[52ch] text-lg text-white/80">{L('Elevate Studio connects the factory’s material library to the companies that sell and install its cabins. The factory controls what can be specified. Companies design with it, under their own name.', 'تربط Elevate Studio مكتبة مواد المصنع بالشركات التي تبيع كبائنه وتركّبها. يتحكم المصنع بما يمكن اختياره، وتصمّم الشركات باسمها وهويتها.')}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to={start} className={buttonClass('gold', 'min-h-12 px-6')}>{L('Start designing', 'ابدأ التصميم')}</Link>
            <Link to="/factory" className={buttonClass('ghost', 'min-h-12 px-6 !text-white ring-1 ring-white/30 hover:bg-white/10')}>{L('Open factory admin', 'افتح إدارة المصنع')}</Link>
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-[1280px] flex-wrap items-start justify-between gap-8 px-5 py-12 sm:px-10">
        <div><StudioMark /><p className="mt-3 max-w-[46ch] text-sm text-steel">{L('Demonstration prototype. Companies, projects, orders and material codes are fictional, and dimensions are not certified manufacturing specifications.', 'نموذج توضيحي. الشركات والمشاريع والطلبات وأرقام المواد خيالية، والأبعاد ليست مواصفات تصنيع معتمدة.')}</p></div>
        <nav aria-label={L('Footer', 'التذييل')} className="flex flex-wrap gap-x-7 gap-y-2 text-sm">
          <Link className="hover:underline" to={start}>{L('Configurator', 'المصمم')}</Link>
          <Link className="hover:underline" to={`/workspace/${companies[0].slug}`}>{L('Company workspace', 'مساحة الشركة')}</Link>
          <Link className="hover:underline" to="/factory">{L('Factory admin', 'إدارة المصنع')}</Link>
        </nav>
      </footer>
    </div>
  )
}

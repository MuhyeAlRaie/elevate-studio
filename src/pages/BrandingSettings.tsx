import { ExternalLink, Upload } from 'lucide-react'
import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { PageTitle, type WorkspaceContext } from '../components/layout/AppShell'
import { brandVars, Button, buttonClass, Card, cx, Field, Logo, previewSrc, toast } from '../components/layout/ui'
import { createCompanies, FACTORY } from '../data/companies'
import type { LogoShape } from '../types'
import { useLang } from '../utils/i18n'
import { app, updateCompany } from '../utils/storage'

const SHAPES: LogoShape[] = ['shaft', 'arrow', 'hex', 'ring']
const PALETTES = [['#14284b', '#c39a4e'], ['#17564f', '#d08a4f'], ['#6b1f2e', '#9aa3ad'], ['#2b2d31', '#c6a56d'], ['#3d2f6b', '#d7a86e'], ['#0f4c75', '#e0b354']]

/** White-label settings. Changes apply to the whole workspace and the 3D cabin as they are made. */
export default function BrandingSettings() {
  const { company } = useOutletContext<WorkspaceContext>()
  const { L, tx } = useLang()
  const companies = app.use((s) => s.companies)
  const [error, setError] = useState('')
  const set = (patch: Parameters<typeof updateCompany>[1]) => updateCompany(company.id, patch)
  const link = `${window.location.origin}${window.location.pathname}#/studio/${company.slug}`

  const upload = (file?: File) => {
    if (!file) return
    setError('')
    if (!file.type.startsWith('image/')) return setError(L('Choose a PNG, JPG or SVG image.', 'اختر صورة PNG أو JPG أو SVG.'))
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      // Scale down so the logo fits comfortably in browser storage.
      const k = Math.min(1, 256 / Math.max(img.width || 256, img.height || 256))
      const c = document.createElement('canvas'); c.width = (img.width || 256) * k; c.height = (img.height || 256) * k
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
      set({ logoImage: c.toDataURL('image/png') }); URL.revokeObjectURL(url)
    }
    img.onerror = () => { setError(L('That image could not be read. Try another file.', 'تعذرت قراءة الصورة. جرّب ملفاً آخر.')); URL.revokeObjectURL(url) }
    img.src = url
  }

  return (
    <>
      <PageTitle title={L('Company branding', 'هوية الشركة')} sub={L('Changes apply immediately to this workspace, the designer page, the PDF and the control panel inside the 3D cabin.', 'تُطبق التغييرات فوراً على مساحة العمل وصفحة المصمم وملف PDF ولوحة التحكم داخل الكابينة ثلاثية الأبعاد.')} />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,440px)_1fr]">
        <Card>
          <div className="space-y-6">
            <Field label={L('Company name', 'اسم الشركة')}><input className="input" value={tx(company.name)} onChange={(e) => set({ name: e.target.value })} /></Field>
            <fieldset>
              <legend className="mb-1.5 text-sm font-medium">{L('Logo', 'الشعار')}</legend>
              <div className="flex flex-wrap gap-2.5">
                {SHAPES.map((s) => { const on = !company.logoImage && company.logoShape === s; return (
                  <button key={s} type="button" aria-label={`${L('Placeholder mark', 'علامة مؤقتة')} ${s}`} aria-pressed={on} onClick={() => set({ logoShape: s, logoImage: null })} className={cx('grid size-14 place-items-center rounded-xl border transition', on ? 'border-transparent ring-2 ring-brand2' : 'border-line hover:border-steel/50')}><Logo company={{ logoShape: s, logoImage: null }} size={28} color={company.primary} /></button>
                ) })}
                <label className={cx('flex min-h-14 items-center gap-2 rounded-xl border border-dashed border-steel/50 px-4 text-sm font-medium transition hover:bg-mist', company.logoImage && 'ring-2 ring-brand2')}>
                  {company.logoImage ? <Logo company={company} size={28} /> : <Upload size={17} />}{L('Upload', 'رفع صورة')}
                  <input type="file" accept="image/*" className="sr-only" onChange={(e) => { upload(e.target.files?.[0]); e.target.value = '' }} />
                </label>
              </div>
              {error && <p role="alert" className="mt-2 text-[13px] text-[#a32d23]">{error}</p>}
            </fieldset>
            <div className="grid grid-cols-2 gap-4">
              {(['primary', 'secondary'] as const).map((k) => (
                <Field key={k} label={k === 'primary' ? L('Primary colour', 'اللون الأساسي') : L('Secondary colour', 'اللون الثانوي')}>
                  <span className="flex items-center gap-2.5"><input type="color" className="input h-[42px] w-16 p-1" value={company[k]} onChange={(e) => set({ [k]: e.target.value })} /><bdi className="text-sm uppercase text-steel">{company[k]}</bdi></span>
                </Field>
              ))}
            </div>
            <div>
              <p className="mb-2 text-sm font-medium">{L('Suggested pairs', 'أزواج مقترحة')}</p>
              <div className="flex flex-wrap gap-2.5">{PALETTES.map(([a, b]) => <button key={a} type="button" aria-label={`${a} ${b}`} onClick={() => set({ primary: a, secondary: b })} className="size-10 rounded-full border border-ink/10 transition hover:scale-110" style={{ background: `linear-gradient(135deg, ${a} 50%, ${b} 50%)` }} />)}</div>
            </div>
            <Button variant="ghost" className="-ms-4" onClick={() => { const o = createCompanies().find((c) => c.id === company.id)!; set({ name: o.name, primary: o.primary, secondary: o.secondary, logoShape: o.logoShape, logoImage: null }); toast(L('Original branding restored', 'تمت استعادة الهوية الأصلية')) }}>{L('Restore original branding', 'استعادة الهوية الأصلية')}</Button>
          </div>
        </Card>

        <div className="space-y-6">
          <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft" style={brandVars(company)}>
            <div className="flex items-center gap-3 border-b border-line px-5 py-3.5"><Logo company={company} size={32} color="var(--brand)" /><span className="leading-tight"><span className="block font-display font-medium">{tx(company.name)}</span><span className="text-xs text-steel">{L('Powered by', 'بدعم من')} {tx(FACTORY.name)}</span></span><span className="ms-auto rounded-lg bg-brand px-4 py-2 text-sm font-medium text-brand-ink">{L('Submit to factory', 'إرسال إلى المصنع')}</span></div>
            <div className="flex h-[330px]">
              <div className="cop-plate flex w-[72px] flex-col items-center justify-center gap-6 border-e border-line">{[0, 1, 2, 3].map((i) => <span key={i} className="cop-button size-9 rounded-full" aria-current={i === 1 ? 'step' : undefined} />)}</div>
              <div className="flex flex-1 items-center justify-center overflow-hidden bg-canvas"><img src={previewSrc('luxury')} alt="" className="h-full object-contain" /></div>
            </div>
          </div>
          <Card title={L('Designer link', 'رابط المصمم')}>
            <p dir="ltr" className="break-all rounded-lg bg-mist px-3 py-2.5 text-sm">{link}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button onClick={() => navigator.clipboard?.writeText(link).then(() => toast(L('Link copied', 'تم نسخ الرابط')), () => toast(L('Select the link and copy it manually.', 'حدد الرابط وانسخه يدوياً.'), true))}>{L('Copy link', 'نسخ الرابط')}</Button>
              <Link to={`/studio/${company.slug}`} className={buttonClass('primary')}><ExternalLink size={16} />{L('Open designer', 'فتح المصمم')}</Link>
            </div>
            <p className="mt-3 text-[13px] text-steel">{L('In this demo, brand changes are stored in this browser and are not visible on other devices.', 'في هذا العرض تُحفظ تغييرات الهوية في هذا المتصفح فقط ولا تظهر على أجهزة أخرى.')}</p>
          </Card>
          <Card title={L('Compare workspaces', 'قارن مساحات العمل')}>
            <div className="grid gap-3 sm:grid-cols-3">{companies.map((c) => (
              <Link key={c.id} to={`/workspace/${c.slug}/branding`} style={brandVars(c)} className={cx('flex items-center gap-3 rounded-xl bg-brand p-4 text-brand-ink transition hover:brightness-125', c.id === company.id && 'ring-2 ring-brand2 ring-offset-2')}><Logo company={c} size={26} color="var(--brand2)" /><span className="text-sm font-medium leading-snug">{tx(c.name)}</span></Link>
            ))}</div>
          </Card>
        </div>
      </div>
    </>
  )
}

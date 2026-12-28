import { FileDown, LayoutDashboard, PanelRightClose, PanelRightOpen, Redo2, RotateCcw, Save, Send, Undo2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { CategoryRail } from '../components/configurator/CategoryRail'
import { DesignSummary } from '../components/configurator/DesignSummary'
import { EngineeringPanel } from '../components/configurator/EngineeringPanel'
import { Viewport } from '../components/configurator/Viewport'
import { brandVars, Button, cx, IconButton, LanguageSwitch, Logo, Segmented, toast } from '../components/layout/ui'
import { MaterialPanel } from '../components/materials/MaterialPanel'
import { NewDesignModal } from '../components/modals/NewDesignModal'
import { SubmitModal } from '../components/modals/SubmitModal'
import { FACTORY } from '../data/companies'
import { metres } from '../three/geometry'
import type { Design } from '../types'
import { captureView } from '../utils/capture'
import { editor, loadConfig, newDesign, openDesign, redo, renameProject, setMode, undo } from '../utils/editor'
import { useLang } from '../utils/i18n'
import { app, saveDesign, storageOk } from '../utils/storage'

export default function Configurator() {
  const { slug } = useParams()
  const [params, setParams] = useSearchParams()
  const companies = app.use((s) => s.companies)
  const company = companies.find((c) => c.slug === slug) ?? companies[0]
  const { L, tx, lang } = useLang()
  const { design, dirty, mode, past, future } = editor.use((s) => s)
  const [summary, setSummary] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [choosing, setChoosing] = useState(params.has('new'))
  const [busy, setBusy] = useState(false)

  // Load what the link asks for, then clean the address.
  const want = params.get('design')
  useEffect(() => {
    app.set({ activeCompanyId: company.id })
    const found = want && app.get().designs.find((d) => d.id === want && d.companyId === company.id)
    if (found) { if (editor.get().design.id !== found.id) openDesign(found) }
    else if (want) toast(L('That design is not saved in this browser.', 'هذا التصميم غير محفوظ في هذا المتصفح.'), true)
    if (editor.get().design.companyId !== company.id) newDesign(company.id, app.get().models.find((m) => m.id === 'luxury')!.defaults)
    if (want || params.has('new')) setParams({}, { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [company.id, want])

  const save = useCallback((details?: Partial<Pick<Design, 'projectName' | 'customer' | 'location'>>): Design => {
    const s = editor.get()
    const changed = s.dirty || !!details && Object.entries(details).some(([k, v]) => s.design[k as 'customer'] !== v)
    const shot = captureView('interior', 360, 450, metres(s.config.dims), 'image/jpeg', 0.82)
    const next: Design = {
      ...s.design, ...details, config: s.config,
      revision: s.saved && changed ? s.design.revision + 1 : s.design.revision,
      updatedAt: new Date().toISOString(), preview: shot ?? s.design.preview,
    }
    saveDesign(next)
    const { config: _config, ...meta } = next
    editor.set({ design: meta, saved: true, dirty: false })
    return next
  }, [])

  const onSave = useCallback(() => {
    const d = save()
    setTimeout(() => toast(storageOk ? L(`Design saved, revision ${d.revision}`, `تم حفظ التصميم، المراجعة ${d.revision}`)
      : L('Browser storage is full, so this design will be lost when you close the page.', 'مساحة تخزين المتصفح ممتلئة، سيُفقد التصميم عند إغلاق الصفحة.'), !storageOk), 200)
  }, [save, L])

  const onPdf = async () => {
    setBusy(true)
    try {
      const { config } = editor.get()
      const dims = metres(config.dims)
      const main = captureView('interior', 1100, 1390, dims)
      const side = captureView('entrance', 700, 1450, dims)
      const { generatePdf } = await import('../utils/pdfGenerator')
      const { models, materials } = app.get()
      const file = await generatePdf({ design: { ...editor.get().design, config }, company, model: models.find((m) => m.id === config.modelId)!, materials, lang, main, side })
      toast(L(`Downloaded ${file}`, `تم تنزيل ${file}`))
    } catch (e) {
      console.error(e)
      toast(L('The PDF could not be created. Try again.', 'تعذر إنشاء ملف PDF. حاول مرة أخرى.'), true)
    } finally { setBusy(false) }
  }

  const onReset = () => {
    const model = app.get().models.find((m) => m.id === editor.get().config.modelId)!
    loadConfig(model.defaults)
    toast(L('Design reset. Use Undo to bring it back.', 'تمت إعادة ضبط التصميم. استخدم تراجع لاستعادته.'))
  }

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || (e.target as HTMLElement).closest('input:not([type=range]), textarea, dialog')) return
      const k = e.key.toLowerCase()
      if (k === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo() }
      else if (k === 'y') { e.preventDefault(); redo() }
      else if (k === 's') { e.preventDefault(); onSave() }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [onSave])

  const actions = (
    <div className="grid grid-cols-2 gap-2">
      <Button onClick={onSave}><Save size={17} />{L('Save design', 'حفظ التصميم')}</Button>
      <Button onClick={onPdf} disabled={busy}><FileDown size={17} />{busy ? L('Creating…', 'جارٍ الإنشاء…') : L('Generate PDF', 'إنشاء PDF')}</Button>
      <Button variant="primary" className="col-span-2 min-h-11" onClick={() => setSubmitting(true)}><Send size={17} className="rtl:-scale-x-100" />{L('Submit to factory', 'إرسال إلى المصنع')}</Button>
    </div>
  )

  return (
    <div style={brandVars(company)} className="flex min-h-dvh flex-col bg-white lg:h-dvh lg:overflow-hidden">
      <header className="z-20 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line bg-white px-4 py-2.5">
        <Link to={`/workspace/${company.slug}`} className="flex items-center gap-3 rounded-lg" title={L('Back to workspace', 'العودة إلى مساحة العمل')}>
          <Logo company={company} size={34} color="var(--brand)" />
          <span className="leading-tight md:max-lg:hidden">
            <span className="block font-display text-[15px] font-medium">{tx(company.name)}</span>
            <span className="block text-xs text-steel">{L('Powered by', 'بدعم من')} {tx(FACTORY.name)}</span>
          </span>
        </Link>
        <div className="mx-1 hidden h-8 w-px bg-line md:block" />
        <div className="min-w-0 flex-1 max-md:order-last max-md:basis-full md:max-w-72">
          <input aria-label={L('Project name', 'اسم المشروع')} value={tx(design.projectName)} onChange={(e) => renameProject(e.target.value)}
            className="w-full truncate rounded-md border border-transparent bg-transparent px-2 py-0.5 font-medium hover:border-line focus:border-line focus:bg-white" />
          <p className="px-2 text-xs text-steel"><bdi>{design.id}</bdi> · {L('Rev', 'مراجعة')} {design.revision}{dirty && ` · ${L('Unsaved changes', 'تغييرات غير محفوظة')}`}</p>
        </div>
        <Segmented className="order-last w-full sm:order-none sm:w-auto lg:mx-auto" label={L('Mode', 'الوضع')} value={mode} onChange={setMode}
          options={[{ id: 'design', name: L('Visual design', 'التصميم المرئي') }, { id: 'engineering', name: L('Engineering', 'الوضع الهندسي') }]} />
        <div className="flex items-center max-lg:ms-auto">
          <IconButton label={L('Undo', 'تراجع')} disabled={!past.length} onClick={undo}><Undo2 size={18} className="rtl:-scale-x-100" /></IconButton>
          <IconButton label={L('Redo', 'إعادة')} disabled={!future.length} onClick={redo}><Redo2 size={18} className="rtl:-scale-x-100" /></IconButton>
          <IconButton label={L('Reset design', 'إعادة ضبط التصميم')} onClick={onReset}><RotateCcw size={17} /></IconButton>
          <span className="mx-2 h-6 w-px bg-line" />
          <IconButton label={L('Workspace', 'مساحة العمل')} onClick={() => { window.location.hash = `/workspace/${company.slug}` }}><LayoutDashboard size={18} /></IconButton>
          <LanguageSwitch />
          <IconButton className="hidden lg:grid" label={summary ? L('Hide summary', 'إخفاء الملخص') : L('Show summary', 'إظهار الملخص')} onClick={() => setSummary(!summary)}>{summary ? <PanelRightClose size={18} className="rtl:-scale-x-100" /> : <PanelRightOpen size={18} className="rtl:-scale-x-100" />}</IconButton>
        </div>
      </header>

      <main className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="sticky top-0 z-10 h-[52dvh] min-h-80 shrink-0 lg:static lg:order-2 lg:h-auto lg:min-h-0 lg:min-w-0 lg:flex-1 lg:shrink"><Viewport company={company} /></div>
        <div className="flex min-h-0 flex-col bg-white lg:order-1 lg:flex-row">
          {mode === 'design' && <CategoryRail />}
          <aside aria-label={mode === 'design' ? L('Materials', 'المواد') : L('Dimensions', 'الأبعاد')} className={cx('thin-scroll border-line lg:overflow-y-auto lg:border-e', mode === 'design' ? 'lg:w-[316px]' : 'lg:w-[360px]')}>
            {mode === 'design' ? <MaterialPanel /> : <EngineeringPanel />}
          </aside>
        </div>
        <aside aria-label={L('Design summary', 'ملخص التصميم')} className={cx('flex flex-col border-line bg-white max-lg:border-t lg:order-3 lg:w-[292px] lg:border-s', !summary && 'lg:hidden')}>
          <div className="thin-scroll min-h-0 flex-1 lg:overflow-y-auto"><DesignSummary /></div>
          <div className="border-t border-line p-4">{actions}</div>
        </aside>
      </main>

      {submitting && <SubmitModal company={company} design={{ ...design, config: editor.get().config }} onSave={save} onClose={() => setSubmitting(false)} />}
      {choosing && <NewDesignModal company={company} onClose={() => setChoosing(false)} />}
    </div>
  )
}

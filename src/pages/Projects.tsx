import { FileDown, Search, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useOutletContext, useSearchParams } from 'react-router-dom'
import { DesignRows } from '../components/dashboard/parts'
import { PageTitle, type WorkspaceContext } from '../components/layout/AppShell'
import { Button, Card, IconButton, Modal, previewSrc, Segmented, toast } from '../components/layout/ui'
import type { Design } from '../types'
import { useLang } from '../utils/i18n'
import { app, deleteDesign, designStatus } from '../utils/storage'

export default function Projects() {
  const { company, newDesign } = useOutletContext<WorkspaceContext>()
  const { L, tx, lang } = useLang()
  const [params, setParams] = useSearchParams()
  const status = params.get('status') ?? 'all'
  const [q, setQ] = useState('')
  const [removing, setRemoving] = useState<Design | null>(null)
  const { designs, orders, models, materials } = app.use((s) => s)
  const mine = designs.filter((d) => d.companyId === company.id)
  const shown = mine
    .filter((d) => status === 'all' || designStatus(d.id, orders) === status)
    .filter((d) => `${tx(d.projectName)} ${tx(d.customer)} ${tx(d.location)} ${d.id}`.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  const pdf = async (d: Design) => {
    try {
      const { generatePdf } = await import('../utils/pdfGenerator')
      const file = await generatePdf({ design: d, company, materials, lang, model: models.find((m) => m.id === d.config.modelId)!, main: previewSrc(d.preview) })
      toast(L(`Downloaded ${file}`, `تم تنزيل ${file}`))
    } catch (e) { console.error(e); toast(L('The PDF could not be created. Try again.', 'تعذر إنشاء ملف PDF. حاول مرة أخرى.'), true) }
  }
  return (
    <>
      <PageTitle title={L('Projects', 'المشاريع')} action={<Button variant="primary" onClick={newDesign}>{L('New design', 'تصميم جديد')}</Button>} />
      <Card>
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <div className="relative min-w-60 flex-1">
            <Search size={17} className="pointer-events-none absolute start-3 top-3 text-steel" />
            <input type="search" className="input ps-10" value={q} onChange={(e) => setQ(e.target.value)} aria-label={L('Search projects', 'البحث في المشاريع')} placeholder={L('Search by name, customer, location or ID', 'ابحث بالاسم أو العميل أو الموقع أو الرقم')} />
          </div>
          <Segmented label={L('Status', 'الحالة')} value={status} onChange={(v) => setParams(v === 'all' ? {} : { status: v }, { replace: true })} options={[
            { id: 'all', name: `${L('All', 'الكل')} ${mine.length}` }, { id: 'active', name: L('Active', 'نشط') }, { id: 'submitted', name: L('Submitted', 'مُرسل') }, { id: 'approved', name: L('Approved', 'معتمد') },
          ]} />
        </div>
        {shown.length ? (
          <DesignRows designs={shown} company={company} actions={(d) => (
            <>
              <IconButton label={L('Download PDF', 'تنزيل PDF')} onClick={() => pdf(d)}><FileDown size={18} /></IconButton>
              <IconButton label={L('Delete', 'حذف')} onClick={() => setRemoving(d)}><Trash2 size={17} /></IconButton>
            </>
          )} />
        ) : <p className="py-14 text-center text-steel">{L('No projects match. Clear the search or choose another status.', 'لا توجد مشاريع مطابقة. امسح البحث أو اختر حالة أخرى.')}</p>}
      </Card>
      {removing && (
        <Modal title={L('Delete this design?', 'حذف هذا التصميم؟')} subtitle={L(`${tx(removing.projectName)} will be removed from this browser. Factory orders already sent are kept.`, `سيُحذف ${tx(removing.projectName)} من هذا المتصفح. تبقى طلبات المصنع المرسلة كما هي.`)} onClose={() => setRemoving(null)}>
          <div className="flex justify-end gap-2"><Button variant="ghost" onClick={() => setRemoving(null)}>{L('Keep design', 'إبقاء التصميم')}</Button><Button variant="primary" onClick={() => { deleteDesign(removing.id); setRemoving(null); toast(L('Design deleted', 'تم حذف التصميم')) }}>{L('Delete design', 'حذف التصميم')}</Button></div>
        </Modal>
      )}
    </>
  )
}

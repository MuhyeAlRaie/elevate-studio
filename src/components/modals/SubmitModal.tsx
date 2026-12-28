import { CheckCircle2, Info } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Company, Design, Order } from '../../types'
import { useLang } from '../../utils/i18n'
import { submitOrder } from '../../utils/storage'
import { Button, Field, Modal } from '../layout/ui'

export function SubmitModal({ company, design, onSave, onClose }: {
  company: Company; design: Design
  /** Saves the design with the confirmed details and returns the stored version. */
  onSave: (details: Pick<Design, 'projectName' | 'customer' | 'location'>) => Design
  onClose: () => void
}) {
  const { L, tx } = useLang()
  const navigate = useNavigate()
  const [f, setF] = useState({ projectName: tx(design.projectName), customer: tx(design.customer), location: tx(design.location), notes: '' })
  const [tried, setTried] = useState(false)
  const [order, setOrder] = useState<Order | null>(null)
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })
  const need = (v: string, msg: string) => (tried && !v.trim() ? msg : undefined)

  const send = () => {
    setTried(true)
    if (!f.projectName.trim() || !f.customer.trim() || !f.location.trim()) return
    // Keep the bilingual sample text when the person did not change it.
    const keep = (k: 'projectName' | 'customer' | 'location') => (f[k].trim() === tx(design[k]) ? design[k] : f[k].trim())
    const details = { projectName: keep('projectName'), customer: keep('customer'), location: keep('location') }
    setOrder(submitOrder(onSave(details), { ...details, notes: f.notes.trim() }))
  }

  if (order) {
    return (
      <Modal title={L('Request submitted', 'تم إرسال الطلب')} onClose={onClose}>
        <div className="flex flex-col items-center text-center">
          <CheckCircle2 size={52} strokeWidth={1.4} className="text-[#23764a]" />
          <p className="mt-4 text-steel">{L('Demo order number', 'رقم الطلب التجريبي')}</p>
          <p className="mt-1 font-display text-3xl font-medium"><bdi>{order.id}</bdi></p>
          <p className="mt-4 max-w-sm text-steel">{L('The request now appears in Factory orders. No real manufacturing order was placed.', 'يظهر الطلب الآن في صفحة طلبات المصنع. لم يتم إنشاء أمر تصنيع حقيقي.')}</p>
          <div className="mt-7 flex flex-wrap justify-center gap-2">
            <Button onClick={onClose}>{L('Keep designing', 'متابعة التصميم')}</Button>
            <Button variant="primary" onClick={() => navigate(`/workspace/${company.slug}/orders`)}>{L('View factory orders', 'عرض طلبات المصنع')}</Button>
          </div>
        </div>
      </Modal>
    )
  }
  return (
    <Modal title={L('Submit to factory', 'إرسال إلى المصنع')} subtitle={L('Confirm the project details for Al Abjal Elevators Factory.', 'أكّد بيانات المشروع لمصنع الأبجل للمصاعد.')} onClose={onClose}>
      <form noValidate onSubmit={(e) => { e.preventDefault(); send() }} className="space-y-4">
        <p className="flex gap-2.5 rounded-lg bg-[#fbf3e2] px-3.5 py-2.5 text-sm text-[#6b4e17]"><Info size={18} className="mt-0.5 shrink-0" />{L('This is a demo request, not an actual manufacturing order.', 'هذا طلب تجريبي وليس أمر تصنيع فعلي.')}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={L('Company name', 'اسم الشركة')}><input className="input bg-mist" readOnly value={tx(company.name)} /></Field>
          <Field label={L('Design reference', 'مرجع التصميم')}><input className="input bg-mist" readOnly dir="ltr" value={design.id} /></Field>
        </div>
        <Field label={L('Project name', 'اسم المشروع')} error={need(f.projectName, L('Enter the project name.', 'أدخل اسم المشروع.'))}><input className="input" aria-invalid={!!need(f.projectName, '1')} value={f.projectName} onChange={set('projectName')} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={L('Customer name', 'اسم العميل')} error={need(f.customer, L('Enter the customer name.', 'أدخل اسم العميل.'))}><input className="input" aria-invalid={!!need(f.customer, '1')} value={f.customer} onChange={set('customer')} /></Field>
          <Field label={L('Project location', 'موقع المشروع')} error={need(f.location, L('Enter the project location.', 'أدخل موقع المشروع.'))}><input className="input" aria-invalid={!!need(f.location, '1')} value={f.location} onChange={set('location')} /></Field>
        </div>
        <Field label={L('Notes', 'ملاحظات')}><textarea className="input min-h-24" value={f.notes} onChange={set('notes')} placeholder={L('Anything the factory should know', 'أي معلومات يجب أن يعرفها المصنع')} /></Field>
        <div className="flex justify-end gap-2 pt-2"><Button variant="ghost" onClick={onClose}>{L('Cancel', 'إلغاء')}</Button><Button type="submit" variant="primary">{L('Submit demo request', 'إرسال الطلب التجريبي')}</Button></div>
      </form>
    </Modal>
  )
}

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Company } from '../../types'
import { newDesign, renameProject } from '../../utils/editor'
import { useLang } from '../../utils/i18n'
import { app } from '../../utils/storage'
import { Button, cx, Field, Modal, previewSrc } from '../layout/ui'

/** First step of every design: name the project and pick a cabin model. */
export function NewDesignModal({ company, onClose }: { company: Company; onClose: () => void }) {
  const { L, tx } = useLang()
  const models = app.use((s) => s.models).filter((m) => m.available)
  const [id, setId] = useState(models[1]?.id ?? models[0]?.id)
  const [name, setName] = useState('')
  const navigate = useNavigate()
  const start = () => {
    const model = models.find((m) => m.id === id)
    if (!model) return
    newDesign(company.id, model.defaults)
    if (name.trim()) renameProject(name.trim())
    onClose()
    navigate(`/studio/${company.slug}`)
  }
  return (
    <Modal wide title={L('Start a new design', 'ابدأ تصميماً جديداً')} subtitle={L('Choose the cabin model to begin with. You can switch models later without losing your materials.', 'اختر طراز الكابينة للبدء. يمكنك تغيير الطراز لاحقاً دون فقدان المواد المختارة.')} onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); start() }} className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          {models.map((m) => (
            <button key={m.id} type="button" aria-pressed={m.id === id} onClick={() => setId(m.id)}
              className={cx('flex overflow-hidden rounded-xl border text-start transition sm:block', m.id === id ? 'border-transparent ring-2 ring-brand2' : 'border-line hover:border-steel/50')}>
              <img src={previewSrc(m.id)} alt="" className="aspect-[4/5] w-28 bg-canvas object-cover sm:w-full" />
              <span className="block p-4">
                <span className="block font-display font-medium">{tx(m.name)}</span>
                <span className="mt-1 block text-sm text-steel">{tx(m.description)}</span>
              </span>
            </button>
          ))}
        </div>
        <Field label={L('Project name', 'اسم المشروع')}><input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder={L('For example, Riyadh Business Tower', 'مثال: برج الرياض للأعمال')} /></Field>
        <div className="flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>{L('Cancel', 'إلغاء')}</Button><Button type="submit" variant="primary" disabled={!id}>{L('Start designing', 'ابدأ التصميم')}</Button></div>
      </form>
    </Modal>
  )
}

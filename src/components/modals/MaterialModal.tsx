import { useState } from 'react'
import { CATEGORIES, TEXTURES } from '../../data/materials'
import type { CategoryId, Material, TextureId } from '../../types'
import { useLang } from '../../utils/i18n'
import { app, upsertMaterial } from '../../utils/storage'
import { Button, Field, Modal, toast } from '../layout/ui'
import { MaterialSwatch } from '../materials/MaterialSwatch'

const PREFIX: Partial<Record<CategoryId, string>> = { walls: 'WL', doors: 'DR', flooring: 'FL', handrails: 'HR' }

/** Adds a surface material, or edits any material in the library. */
export function MaterialModal({ material, onClose }: { material: Material | null; onClose: () => void }) {
  const { L } = useLang()
  const names = material && typeof material.name !== 'string' ? material.name : { en: '', ar: '' }
  const [draft, setDraft] = useState<Material>(() => material ?? {
    id: '', category: 'walls', name: '', available: true, custom: true,
    look: { color: '#b7a58a', metalness: 1, roughness: 0.3, texture: 'brushed', tile: 0.9 },
  })
  const [en, setEn] = useState(names.en)
  const [ar, setAr] = useState(names.ar)
  const [tried, setTried] = useState(false)
  const look = draft.look
  const setLook = (p: Partial<typeof look>) => setDraft({ ...draft, look: { ...look, ...p } })
  const fixed = !PREFIX[draft.category]

  const save = () => {
    setTried(true)
    if (!en.trim()) return
    let id = draft.id
    if (!id) {
      const ids = app.get().materials.map((m) => m.id)
      let n = 901; while (ids.includes(`${PREFIX[draft.category]}-${n}`)) n++
      id = `${PREFIX[draft.category]}-${n}`
    }
    upsertMaterial({ ...draft, id, name: { en: en.trim(), ar: ar.trim() || en.trim() } })
    toast(material ? L('Material updated', 'تم تحديث المادة') : L('Material added. It is now available in the configurator.', 'تمت إضافة المادة وأصبحت متاحة في المصمم.'))
    onClose()
  }
  const textureNames: Record<TextureId, string> = {
    brushed: L('Brushed metal', 'معدن مصقول'), 'marble-white': L('White marble', 'رخام أبيض'), 'marble-black': L('Black marble', 'رخام أسود'),
    'granite-dark': L('Dark granite', 'جرانيت داكن'), 'stone-beige': L('Beige stone', 'حجر بيج'), 'oak-dark': L('Dark oak', 'بلوط داكن'), 'wood-light': L('Light wood', 'خشب فاتح'),
  }
  return (
    <Modal title={material ? L('Edit material', 'تعديل المادة') : L('Add material', 'إضافة مادة')} onClose={onClose}>
      <form noValidate onSubmit={(e) => { e.preventDefault(); save() }} className="space-y-4">
        <MaterialSwatch material={draft} className="h-28 w-full rounded-xl border border-line" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={L('English name', 'الاسم بالإنجليزية')} error={tried && !en.trim() ? L('Enter an English name.', 'أدخل الاسم بالإنجليزية.') : undefined}><input className="input" dir="ltr" value={en} onChange={(e) => setEn(e.target.value)} /></Field>
          <Field label={L('Arabic name', 'الاسم بالعربية')}><input className="input" dir="rtl" value={ar} onChange={(e) => setAr(e.target.value)} /></Field>
        </div>
        {!material && (
          <Field label={L('Category', 'الفئة')}><select className="input" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value as CategoryId })}>
            {CATEGORIES.filter((c) => PREFIX[c.id]).map((c) => <option key={c.id} value={c.id}>{L((c.name as { en: string }).en, (c.name as { ar: string }).ar)}</option>)}
          </select></Field>
        )}
        {!fixed && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={L('Surface', 'السطح')}><select className="input" value={look.texture ?? ''} onChange={(e) => {
                const t = e.target.value as TextureId | ''
                const metal = !t || t === 'brushed'
                setLook({ texture: t || undefined, metalness: metal ? 1 : 0, tile: t === 'brushed' ? 0.9 : 1.2, color: metal ? (look.metalness ? look.color : '#c9ccd0') : '#ffffff', mirror: undefined })
              }}>
                <option value="">{L('Smooth, no pattern', 'أملس بدون نقش')}</option>{TEXTURES.map((t) => <option key={t} value={t}>{textureNames[t]}</option>)}
              </select></Field>
              <Field label={L('Colour', 'اللون')}><input type="color" className="input h-[42px] p-1" value={look.color} onChange={(e) => setLook({ color: e.target.value })} /></Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={L('Gloss', 'اللمعان')}><input type="range" className="slider" min={0} max={100} value={Math.round((1 - look.roughness) * 100)} style={{ ['--fill' as string]: `${(1 - look.roughness) * 100}%` }} onChange={(e) => setLook({ roughness: Math.max(0.03, 1 - Number(e.target.value) / 100) })} /></Field>
              <Field label={L('Metallic', 'المعدنية')}><input type="range" className="slider" min={0} max={100} value={look.metalness * 100} style={{ ['--fill' as string]: `${look.metalness * 100}%` }} onChange={(e) => setLook({ metalness: Number(e.target.value) / 100 })} /></Field>
            </div>
          </>
        )}
        <label className="flex items-center gap-2.5 text-sm"><input type="checkbox" className="size-4 accent-ink" checked={draft.available} onChange={(e) => setDraft({ ...draft, available: e.target.checked })} />{L('Available to companies', 'متاحة للشركات')}</label>
        <div className="flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>{L('Cancel', 'إلغاء')}</Button><Button type="submit" variant="primary">{material ? L('Save changes', 'حفظ التغييرات') : L('Add material', 'إضافة المادة')}</Button></div>
      </form>
    </Modal>
  )
}

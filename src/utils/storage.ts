import { CABIN_MODELS } from '../data/cabinModels'
import { createCompanies } from '../data/companies'
import { createActivities, createDemoWork } from '../data/demoProjects'
import { MATERIALS } from '../data/materials'
import type { Activity, AppState, Company, Design, Material, Order, OrderStatus } from '../types'
import { createStore } from './createStore'

const KEY = 'elevate-studio/v1'

function seed(): AppState {
  return {
    lang: 'en',
    companies: createCompanies(),
    activeCompanyId: 'riyadh',
    materials: MATERIALS,
    models: CABIN_MODELS,
    ...createDemoWork(),
    activities: createActivities(),
  }
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...seed(), ...(JSON.parse(raw) as AppState) }
  } catch { /* private mode or corrupt data: start from the sample data */ }
  return seed()
}

export const app = createStore<AppState>(load())

/** False when the last write was refused (storage full or blocked). */
export let storageOk = true
let timer = 0
const persist = () => {
  try { localStorage.setItem(KEY, JSON.stringify(app.get())); storageOk = true } catch { storageOk = false }
}
app.subscribe(() => { clearTimeout(timer); timer = window.setTimeout(persist, 120) })
window.addEventListener('pagehide', persist)

export function resetDemo() {
  app.set({ ...seed(), lang: app.get().lang })
}

const log = (kind: Activity['kind'], en: string, ar: string): Activity => ({
  id: crypto.randomUUID?.() ?? String(Math.random()), at: new Date().toISOString(), kind, text: { en, ar },
})
const en = (t: Design['projectName']) => (typeof t === 'string' ? t : t.en)
const ar = (t: Design['projectName']) => (typeof t === 'string' ? t : t.ar)

function nextId(prefix: string, ids: string[]) {
  const year = new Date().getFullYear()
  const max = Math.max(0, ...ids.map((id) => Number(id.split('-').pop()) || 0))
  return `${prefix}-${year}-${String(max + 1).padStart(4, '0')}`
}
export const nextDesignId = () => nextId('ELV', app.get().designs.map((d) => d.id))

export function saveDesign(design: Design) {
  app.set((s) => {
    const exists = s.designs.some((d) => d.id === design.id)
    const company = s.companies.find((c) => c.id === design.companyId)!
    return {
      designs: exists ? s.designs.map((d) => (d.id === design.id ? design : d)) : [design, ...s.designs],
      activities: [log('design',
        `${en(company.name)} saved ${en(design.projectName)}, revision ${design.revision}`,
        `حفظت ${ar(company.name)} مشروع ${ar(design.projectName)}، المراجعة ${design.revision}`), ...s.activities].slice(0, 40),
    }
  })
}

export function deleteDesign(id: string) {
  app.set((s) => ({ designs: s.designs.filter((d) => d.id !== id) }))
}

export function submitOrder(design: Design, details: Pick<Order, 'projectName' | 'customer' | 'location' | 'notes'>): Order {
  const now = new Date().toISOString()
  const order: Order = {
    id: nextId('AAF', app.get().orders.map((o) => o.id)),
    designId: design.id, companyId: design.companyId, ...details,
    revision: design.revision, config: structuredClone(design.config), preview: design.preview,
    status: 'submitted', createdAt: now, history: [{ status: 'submitted', at: now }],
  }
  app.set((s) => {
    const company = s.companies.find((c) => c.id === design.companyId)!
    return {
      orders: [order, ...s.orders],
      activities: [log('order', `${en(company.name)} submitted ${en(order.projectName)}`, `أرسلت ${ar(company.name)} مشروع ${ar(order.projectName)}`), ...s.activities].slice(0, 40),
    }
  })
  return order
}

export const STATUSES: { id: OrderStatus; name: { en: string; ar: string }; color: string }[] = [
  { id: 'submitted', name: { en: 'Submitted', ar: 'مُرسل' }, color: '#5b6b80' },
  { id: 'review', name: { en: 'Under review', ar: 'قيد المراجعة' }, color: '#a06a10' },
  { id: 'approved', name: { en: 'Approved', ar: 'معتمد' }, color: '#2467a6' },
  { id: 'production', name: { en: 'In production', ar: 'قيد التصنيع' }, color: '#6d4aa8' },
  { id: 'completed', name: { en: 'Completed', ar: 'مكتمل' }, color: '#23764a' },
]
export const statusOf = (id: OrderStatus) => STATUSES.find((s) => s.id === id)!

export function setOrderStatus(id: string, status: OrderStatus) {
  app.set((s) => {
    const order = s.orders.find((o) => o.id === id)
    if (!order || order.status === status) return {}
    const rank = STATUSES.findIndex((x) => x.id === status)
    const history = [...order.history.filter((h) => STATUSES.findIndex((x) => x.id === h.status) < rank), { status, at: new Date().toISOString() }]
    const name = statusOf(status).name
    return {
      orders: s.orders.map((o) => (o.id === id ? { ...o, status, history } : o)),
      activities: [log('status', `${en(order.projectName)} moved to ${name.en}`, `انتقل ${ar(order.projectName)} إلى ${name.ar}`), ...s.activities].slice(0, 40),
    }
  })
}

export function upsertMaterial(m: Material) {
  app.set((s) => {
    const exists = s.materials.some((x) => x.id === m.id)
    return {
      materials: exists ? s.materials.map((x) => (x.id === m.id ? m : x)) : [...s.materials, m],
      activities: [log('material', `${en(m.name)} ${exists ? 'updated' : 'added'} in the library`, `${exists ? 'تم تحديث' : 'تمت إضافة'} ${ar(m.name)} في المكتبة`), ...s.activities].slice(0, 40),
    }
  })
}

export function updateCompany(id: string, patch: Partial<Company>) {
  app.set((s) => ({ companies: s.companies.map((c) => (c.id === id ? { ...c, ...patch } : c)) }))
}

export type DesignStatus = 'active' | 'submitted' | 'approved'
/** A project's status follows its latest factory order. */
export function designStatus(designId: string, orders: Order[]): DesignStatus {
  const order = orders.find((o) => o.designId === designId)
  if (!order) return 'active'
  return order.status === 'submitted' || order.status === 'review' ? 'submitted' : 'approved'
}

import { CABIN_MODELS } from '../data/cabinModels'
import { CATEGORIES } from '../data/materials'
import type { CategoryId, Design, DesignConfig, Dimensions, Material, PartFinish, PartId, Text } from '../types'
import { createStore } from './createStore'
import { nextDesignId } from './storage'

export type ViewId = 'interior' | 'inside' | 'entrance' | 'exit' | 'panel' | 'ceiling' | 'floor' | 'iso'
export type WallScope = 'all' | 'wallRear' | 'wallLeft' | 'wallRight'
export const WALLS = ['wallRear', 'wallLeft', 'wallRight'] as const

interface EditorState {
  design: Omit<Design, 'config'>
  /** False until the design has been written to the project list. */
  saved: boolean
  dirty: boolean
  config: DesignConfig
  past: DesignConfig[]
  future: DesignConfig[]
  category: CategoryId
  wallScope: WallScope
  /** Changes on every selection so the outline can flash again. */
  flash: { part: PartId | null; n: number }
  mode: 'design' | 'engineering'
  view: { id: ViewId; n: number }
  doorsOpen: boolean
  showFront: boolean
}

const blank = (companyId: string, config: DesignConfig): EditorState => {
  const now = new Date().toISOString()
  return {
    design: {
      id: nextDesignId(), companyId, revision: 1, createdAt: now, updatedAt: now, preview: config.modelId,
      projectName: { en: 'Untitled project', ar: 'مشروع بلا عنوان' }, customer: '', location: '',
    },
    saved: false, dirty: false, config, past: [], future: [],
    category: 'walls', wallScope: 'all', flash: { part: null, n: 0 }, mode: 'design',
    view: { id: 'interior', n: 0 }, doorsOpen: false, showFront: false,
  }
}

// Unsaved work survives a page refresh within the same tab.
const DRAFT = 'elevate-studio/draft'
function initial(): EditorState {
  const fresh = blank('riyadh', structuredClone(CABIN_MODELS[1].defaults))
  try {
    const draft = JSON.parse(sessionStorage.getItem(DRAFT) ?? 'null') as Pick<EditorState, 'design' | 'saved' | 'dirty' | 'config'> | null
    return draft?.config && draft.design ? { ...fresh, ...draft } : fresh
  } catch { return fresh }
}
export const editor = createStore<EditorState>(initial())
let draftTimer = 0
editor.subscribe(() => {
  clearTimeout(draftTimer)
  draftTimer = window.setTimeout(() => {
    const { design, saved, dirty, config } = editor.get()
    try { sessionStorage.setItem(DRAFT, JSON.stringify({ design, saved, dirty, config })) } catch { /* storage blocked: the draft lives in memory only */ }
  }, 200)
})

export const newDesign = (companyId: string, config: DesignConfig) => editor.set(blank(companyId, structuredClone(config)))

export function openDesign({ config, ...design }: Design) {
  editor.set({ ...blank(design.companyId, structuredClone(config)), design, saved: true })
}

// ---- History ----------------------------------------------------------------
let lastKey = ''
let lastAt = 0
/** Applies a change. Repeated changes with the same key (a slider drag) collapse into one undo step. */
function commit(recipe: (c: DesignConfig) => DesignConfig, key = '') {
  const now = Date.now()
  const merge = key !== '' && key === lastKey && now - lastAt < 700
  lastKey = key; lastAt = now
  editor.set((s) => ({
    config: recipe(s.config), dirty: true, future: [],
    past: merge ? s.past : [...s.past, s.config].slice(-60),
  }))
}
export function undo() {
  lastKey = ''
  editor.set((s) => (s.past.length ? { config: s.past.at(-1)!, past: s.past.slice(0, -1), future: [s.config, ...s.future], dirty: true } : {}))
}
export function redo() {
  lastKey = ''
  editor.set((s) => (s.future.length ? { config: s.future[0], past: [...s.past, s.config], future: s.future.slice(1), dirty: true } : {}))
}

// ---- Edits ------------------------------------------------------------------
export function partsFor(category: CategoryId, scope: WallScope): PartId[] {
  switch (category) {
    case 'walls': return scope === 'all' ? [...WALLS] : [scope]
    case 'flooring': return ['floor']
    case 'handrails': return ['handrail']
    case 'accessories': return []
    default: return [category]
  }
}
export const categoryOf = (part: PartId): CategoryId =>
  part.startsWith('wall') ? 'walls' : part === 'floor' ? 'flooring' : part === 'handrail' ? 'handrails' : (part as CategoryId)

function patchParts(patch: Partial<PartFinish>, key?: string) {
  const { category, wallScope } = editor.get()
  const targets = partsFor(category, wallScope)
  commit((c) => ({ ...c, parts: { ...c.parts, ...Object.fromEntries(targets.map((p) => [p, { ...c.parts[p], ...patch }])) } }), key)
}

export function applyMaterial(m: Material) {
  if (m.accessory) return toggleAccessory(m.accessory)
  patchParts({ materialId: m.id })
}
export const applyFinish = (finish: PartFinish['finish']) => patchParts({ finish })
export const applyTint = (tint: string | null) => patchParts({ tint }, tint ? 'tint' : '')
export const setBrightness = (brightness: number) => commit((c) => ({ ...c, brightness }), 'brightness')
export const setDimension = (axis: keyof Dimensions, value: number) =>
  commit((c) => ({ ...c, dims: { ...c.dims, [axis]: value } }), `dim-${axis}`)

function toggleAccessory(id: keyof DesignConfig['accessories']) {
  commit((c) => {
    const next = { ...c.accessories, [id]: !c.accessories[id] }
    if (id === 'mirrorHalf' && next.mirrorHalf) next.mirrorFull = false
    if (id === 'mirrorFull' && next.mirrorFull) next.mirrorHalf = false
    return { ...c, accessories: next }
  })
}
/** Switches the panel architecture but keeps every finish already chosen. */
export const setModel = (modelId: string) => commit((c) => ({ ...c, modelId }))
export const loadConfig = (config: DesignConfig) => commit(() => structuredClone(config))
export const renameProject = (projectName: Text) => editor.set((s) => ({ design: { ...s.design, projectName }, dirty: true }))

// ---- View -------------------------------------------------------------------
const VIEW_FOR: Record<CategoryId, ViewId> = {
  walls: 'interior', doors: 'entrance', ceiling: 'ceiling', flooring: 'floor',
  panel: 'panel', handrails: 'interior', lighting: 'interior', accessories: 'interior',
}
export function setView(id: ViewId) {
  editor.set((s) => ({ view: { id, n: s.view.n + 1 }, showFront: id === 'entrance', doorsOpen: id === 'entrance' ? s.doorsOpen : false }))
}
export function setCategory(category: CategoryId, move = true) {
  editor.set((s) => ({ category, flash: { part: partsFor(category, s.wallScope)[0] ?? null, n: s.flash.n + 1 } }))
  if (move && editor.get().mode === 'design') setView(VIEW_FOR[category])
}
/** Called when a component is clicked in the 3D view: selects it without moving the camera. */
export function selectPart(part: PartId) {
  const category = categoryOf(part)
  editor.set((s) => ({
    category,
    wallScope: category === 'walls' ? (part as WallScope) : s.wallScope,
    flash: { part, n: s.flash.n + 1 },
  }))
}
export function setWallScope(wallScope: WallScope) {
  editor.set((s) => ({ wallScope, flash: { part: wallScope === 'all' ? null : wallScope, n: s.flash.n + 1 } }))
}
export function setMode(mode: 'design' | 'engineering') {
  editor.set({ mode })
  setView(mode === 'engineering' ? 'iso' : 'interior')
}
export const nextCategory = (step: number) => {
  const i = CATEGORIES.findIndex((c) => c.id === editor.get().category)
  setCategory(CATEGORIES[(i + step + CATEGORIES.length) % CATEGORIES.length].id)
}

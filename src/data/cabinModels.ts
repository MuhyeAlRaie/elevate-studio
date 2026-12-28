import type { AccessoryId, CabinModel, DesignConfig, Dimensions, PartId, SeriesId } from '../types'

/** Demonstration limits only. These are not certified manufacturing specifications. */
export const LIMITS: Record<keyof Dimensions, { min: number; max: number }> = {
  width: { min: 1000, max: 2000 },
  depth: { min: 1000, max: 2000 },
  height: { min: 2100, max: 2500 },
}

interface Recipe {
  model: SeriesId
  walls: string | [rear: string, left: string, right: string]
  doors: string; ceiling: string; floor: string; panel: string; rail: string; light: string
  extras?: AccessoryId[]
  dims?: [w: number, d: number, h: number]
}

/** Compact way to describe a complete cabin by material code. */
export function buildConfig(r: Recipe): DesignConfig {
  const [rear, left, right] = Array.isArray(r.walls) ? r.walls : [r.walls, r.walls, r.walls]
  const ids: Record<PartId, string> = {
    wallRear: rear, wallLeft: left, wallRight: right, doors: r.doors, ceiling: r.ceiling,
    floor: r.floor, panel: r.panel, handrail: r.rail, lighting: r.light,
  }
  const parts = Object.fromEntries(
    Object.entries(ids).map(([k, materialId]) => [k, { materialId, finish: 'standard', tint: null }]),
  ) as DesignConfig['parts']
  const has = (a: AccessoryId) => r.extras?.includes(a) ?? false
  const [width, depth, height] = r.dims ?? [1500, 1500, 2350]
  return {
    modelId: r.model,
    parts,
    accessories: { mirrorHalf: has('mirrorHalf'), mirrorFull: has('mirrorFull'), skirting: has('skirting'), screen: has('screen'), camera: has('camera') },
    brightness: 1,
    dims: { width, depth, height },
  }
}

export const CABIN_MODELS: CabinModel[] = [
  {
    id: 'modern', code: 'MS-10', available: true,
    name: { en: 'Modern Series', ar: 'السلسلة الحديثة' },
    tagline: { en: 'Flush vertical panels', ar: 'ألواح رأسية مستوية' },
    description: { en: 'Full-height panels separated by fine shadow gaps, for offices and contemporary residences.', ar: 'ألواح بكامل الارتفاع تفصلها فواصل ظل دقيقة، للمكاتب والمساكن المعاصرة.' },
    defaults: buildConfig({ model: 'modern', walls: 'WL-101', doors: 'DR-101', ceiling: 'CL-101', floor: 'FL-203', panel: 'CP-201', rail: 'HR-101', light: 'LT-400', extras: ['skirting', 'mirrorHalf'], dims: [1400, 1400, 2300] }),
  },
  {
    id: 'luxury', code: 'LX-20', available: true,
    name: { en: 'Luxury Series', ar: 'السلسلة الفاخرة' },
    tagline: { en: 'Metal inlays and corner light', ar: 'تطعيمات معدنية وإضاءة زوايا' },
    description: { en: 'Large slabs framed by slim metal inlays, with vertical light lines in the rear corners.', ar: 'ألواح كبيرة مؤطرة بتطعيمات معدنية رفيعة مع خطوط إضاءة رأسية في الزوايا الخلفية.' },
    defaults: buildConfig({ model: 'luxury', walls: ['WL-202', 'WL-102', 'WL-102'], doors: 'DR-102', ceiling: 'CL-201', floor: 'FL-202', panel: 'CP-201', rail: 'HR-102', light: 'LT-300', extras: ['skirting'], dims: [1600, 1500, 2400] }),
  },
  {
    id: 'classic', code: 'CL-30', available: true,
    name: { en: 'Classic Series', ar: 'السلسلة الكلاسيكية' },
    tagline: { en: 'Framed wainscot panelling', ar: 'كسوة خشبية مؤطرة' },
    description: { en: 'Raised upper and lower panels with a dado rail, suited to hotels and private villas.', ar: 'ألواح علوية وسفلية بارزة مع إفريز أوسط، تناسب الفنادق والفلل الخاصة.' },
    defaults: buildConfig({ model: 'classic', walls: 'WL-301', doors: 'DR-103', ceiling: 'CL-103', floor: 'FL-204', panel: 'CP-101', rail: 'HR-104', light: 'LT-300', extras: ['skirting', 'mirrorHalf'], dims: [1400, 1500, 2300] }),
  },
]

/** Named cabins used by the sample projects. Each has a rendered preview in /public/previews. */
export const LOOKS: Record<string, DesignConfig> = {
  modern: CABIN_MODELS[0].defaults,
  luxury: CABIN_MODELS[1].defaults,
  classic: CABIN_MODELS[2].defaults,
  tower: buildConfig({ model: 'luxury', walls: ['WL-201', 'WL-102', 'WL-102'], doors: 'DR-102', ceiling: 'CL-201', floor: 'FL-201', panel: 'CP-301', rail: 'HR-102', light: 'LT-300', extras: ['skirting', 'camera'], dims: [1700, 1600, 2450] }),
  clinic: buildConfig({ model: 'modern', walls: ['WL-202', 'WL-101', 'WL-101'], doors: 'DR-101', ceiling: 'CL-102', floor: 'FL-204', panel: 'CP-101', rail: 'HR-101', light: 'LT-600', extras: ['skirting', 'camera'], dims: [1600, 2000, 2300] }),
  hotel: buildConfig({ model: 'classic', walls: ['WL-301', 'WL-301', 'WL-301'], doors: 'DR-102', ceiling: 'CL-201', floor: 'FL-202', panel: 'CP-101', rail: 'HR-102', light: 'LT-270', extras: ['mirrorHalf'], dims: [1500, 1500, 2400] }),
  gallery: buildConfig({ model: 'modern', walls: ['WL-401', 'WL-201', 'WL-201'], doors: 'DR-103', ceiling: 'CL-101', floor: 'FL-203', panel: 'CP-301', rail: 'HR-104', light: 'LT-300', extras: ['screen'], dims: [1500, 1400, 2400] }),
  villa: buildConfig({ model: 'luxury', walls: ['WL-103', 'WL-202', 'WL-202'], doors: 'DR-103', ceiling: 'CL-103', floor: 'FL-301', panel: 'CP-201', rail: 'HR-104', light: 'LT-300', extras: ['mirrorFull'], dims: [1200, 1300, 2300] }),
}

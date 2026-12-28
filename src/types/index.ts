export type Lang = 'en' | 'ar'
/** Seed data is bilingual; anything a person types is a plain string. */
export type Text = string | { en: string; ar: string }

export type CategoryId =
  | 'walls' | 'doors' | 'ceiling' | 'flooring'
  | 'panel' | 'handrails' | 'lighting' | 'accessories'

/** Every individually customisable mesh group in the cabin. */
export type PartId =
  | 'wallRear' | 'wallLeft' | 'wallRight'
  | 'doors' | 'ceiling' | 'floor' | 'panel' | 'handrail' | 'lighting'

export type TextureId =
  | 'brushed' | 'marble-white' | 'marble-black' | 'granite-dark'
  | 'stone-beige' | 'oak-dark' | 'wood-light'

export type CeilingVariant = 'linear' | 'square' | 'circular' | 'decorative'
export type PanelVariant = 'buttons' | 'glass' | 'touch'
export type AccessoryId = 'mirrorHalf' | 'mirrorFull' | 'skirting' | 'screen' | 'camera'

/** Physically based description of a surface. */
export interface SurfaceLook {
  color: string
  metalness: number
  roughness: number
  texture?: TextureId
  /** Real-world size of one texture repeat, in metres. */
  tile?: number
  /** Render with a true planar reflection. */
  mirror?: boolean
}

export interface Material {
  id: string
  category: CategoryId
  name: Text
  look: SurfaceLook
  ceiling?: CeilingVariant
  panel?: PanelVariant
  kelvin?: number
  accessory?: AccessoryId
  available: boolean
  custom?: boolean
}

export type SurfaceFinish = 'standard' | 'polished' | 'satin' | 'matte'

export interface PartFinish {
  materialId: string
  finish: SurfaceFinish
  /** Hex colour multiplied over the material, or null for the supplied colour. */
  tint: string | null
}

export interface Dimensions { width: number; depth: number; height: number }

export interface DesignConfig {
  modelId: string
  parts: Record<PartId, PartFinish>
  accessories: Record<AccessoryId, boolean>
  brightness: number
  dims: Dimensions
}

export type SeriesId = 'modern' | 'luxury' | 'classic'

export interface CabinModel {
  id: SeriesId
  code: string
  name: Text
  tagline: Text
  description: Text
  defaults: DesignConfig
  available: boolean
}

export type LogoShape = 'shaft' | 'arrow' | 'hex' | 'ring'

export interface Subscription {
  plan: 'starter' | 'professional' | 'enterprise'
  status: 'active' | 'trial' | 'paused'
  seatsUsed: number
  seats: number
  designQuota: number
  renewsAt: string
}

export interface Company {
  id: string
  slug: string
  name: Text
  city: Text
  logoShape: LogoShape
  logoImage: string | null
  primary: string
  secondary: string
  subscription: Subscription
}

export interface Design {
  id: string
  companyId: string
  projectName: Text
  customer: Text
  location: Text
  config: DesignConfig
  revision: number
  createdAt: string
  updatedAt: string
  /** Bundled preview image name, or a data URL captured on save. */
  preview: string
}

export type OrderStatus = 'submitted' | 'review' | 'approved' | 'production' | 'completed'

export interface Order {
  id: string
  designId: string
  companyId: string
  projectName: Text
  customer: Text
  location: Text
  notes: string
  revision: number
  config: DesignConfig
  preview: string
  status: OrderStatus
  createdAt: string
  history: { status: OrderStatus; at: string }[]
}

export interface Activity {
  id: string
  at: string
  kind: 'order' | 'status' | 'material' | 'company' | 'design'
  text: { en: string; ar: string }
}

export interface AppState {
  lang: Lang
  companies: Company[]
  activeCompanyId: string
  materials: Material[]
  models: CabinModel[]
  designs: Design[]
  orders: Order[]
  activities: Activity[]
}

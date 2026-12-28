import type { AccessoryId, CategoryId, Material, SurfaceFinish, Text } from '../types'

const STEEL = { color: '#c9ccd0', metalness: 1, roughness: 0.34, texture: 'brushed', tile: 0.9 } as const
const CHAMPAGNE = { color: '#dcc7a0', metalness: 1, roughness: 0.3, texture: 'brushed', tile: 0.9 } as const
const plain = { color: '#c9ccd0', metalness: 1, roughness: 0.3 }

/** Sample material library. Codes are demonstration references, not catalogue numbers. */
export const MATERIALS: Material[] = [
  // Walls
  { id: 'WL-101', category: 'walls', name: { en: 'Brushed Stainless Steel', ar: 'ستانلس ستيل مصقول خطي' }, look: STEEL, available: true },
  { id: 'WL-102', category: 'walls', name: { en: 'Champagne Gold', ar: 'ذهبي شامبين' }, look: CHAMPAGNE, available: true },
  { id: 'WL-201', category: 'walls', name: { en: 'Black Marble', ar: 'رخام أسود' }, look: { color: '#ffffff', metalness: 0, roughness: 0.14, texture: 'marble-black', tile: 1.5 }, available: true },
  { id: 'WL-202', category: 'walls', name: { en: 'White Marble', ar: 'رخام أبيض' }, look: { color: '#ffffff', metalness: 0, roughness: 0.18, texture: 'marble-white', tile: 1.6 }, available: true },
  { id: 'WL-301', category: 'walls', name: { en: 'Dark Oak Wood', ar: 'خشب بلوط داكن' }, look: { color: '#ffffff', metalness: 0, roughness: 0.46, texture: 'oak-dark', tile: 1.1 }, available: true },
  { id: 'WL-401', category: 'walls', name: { en: 'Bronze Mirror', ar: 'مرآة برونزية' }, look: { color: '#b8936c', metalness: 1, roughness: 0.04, mirror: true }, available: true },
  { id: 'WL-103', category: 'walls', name: { en: 'Rose Gold', ar: 'ذهبي وردي' }, look: { color: '#dcb3a0', metalness: 1, roughness: 0.3, texture: 'brushed', tile: 0.9 }, available: true },
  // Doors
  { id: 'DR-101', category: 'doors', name: { en: 'Stainless Steel', ar: 'ستانلس ستيل' }, look: STEEL, available: true },
  { id: 'DR-102', category: 'doors', name: { en: 'Champagne Gold', ar: 'ذهبي شامبين' }, look: CHAMPAGNE, available: true },
  { id: 'DR-401', category: 'doors', name: { en: 'Black Mirror', ar: 'مرآة سوداء' }, look: { color: '#3a3c42', metalness: 1, roughness: 0.05 }, available: true },
  { id: 'DR-103', category: 'doors', name: { en: 'Bronze Finish', ar: 'تشطيب برونزي' }, look: { color: '#8f6a48', metalness: 1, roughness: 0.32, texture: 'brushed', tile: 0.9 }, available: true },
  // Flooring
  { id: 'FL-201', category: 'flooring', name: { en: 'White Marble', ar: 'رخام أبيض' }, look: { color: '#ffffff', metalness: 0, roughness: 0.16, texture: 'marble-white', tile: 1.2 }, available: true },
  { id: 'FL-202', category: 'flooring', name: { en: 'Black Marble', ar: 'رخام أسود' }, look: { color: '#ffffff', metalness: 0, roughness: 0.12, texture: 'marble-black', tile: 1.2 }, available: true },
  { id: 'FL-203', category: 'flooring', name: { en: 'Dark Granite', ar: 'جرانيت داكن' }, look: { color: '#ffffff', metalness: 0, roughness: 0.3, texture: 'granite-dark', tile: 0.6 }, available: true },
  { id: 'FL-204', category: 'flooring', name: { en: 'Beige Stone', ar: 'حجر بيج' }, look: { color: '#ffffff', metalness: 0, roughness: 0.42, texture: 'stone-beige', tile: 1 }, available: true },
  { id: 'FL-301', category: 'flooring', name: { en: 'Light Wood', ar: 'خشب فاتح' }, look: { color: '#ffffff', metalness: 0, roughness: 0.4, texture: 'wood-light', tile: 1 }, available: true },
  // Ceilings
  { id: 'CL-101', category: 'ceiling', name: { en: 'Modern LED', ar: 'إضاءة LED حديثة' }, look: { ...plain, color: '#e9ebee', roughness: 0.45, metalness: 0.2 }, ceiling: 'linear', available: true },
  { id: 'CL-102', category: 'ceiling', name: { en: 'Square LED', ar: 'إضاءة LED مربعة' }, look: { ...plain, color: '#d5d8dc', roughness: 0.32 }, ceiling: 'square', available: true },
  { id: 'CL-103', category: 'ceiling', name: { en: 'Circular LED', ar: 'إضاءة LED دائرية' }, look: { ...plain, color: '#eceef0', roughness: 0.5, metalness: 0.1 }, ceiling: 'circular', available: true },
  { id: 'CL-201', category: 'ceiling', name: { en: 'Premium Decorative Ceiling', ar: 'سقف زخرفي فاخر' }, look: { ...plain, color: '#dcc7a0', roughness: 0.28 }, ceiling: 'decorative', available: true },
  // Control panels
  { id: 'CP-101', category: 'panel', name: { en: 'Stainless Steel Button Panel', ar: 'لوحة أزرار ستانلس ستيل' }, look: STEEL, panel: 'buttons', available: true },
  { id: 'CP-201', category: 'panel', name: { en: 'Black Glass Panel', ar: 'لوحة زجاج أسود' }, look: { color: '#0d0e11', metalness: 0.2, roughness: 0.06 }, panel: 'glass', available: true },
  { id: 'CP-301', category: 'panel', name: { en: 'Touchscreen Panel', ar: 'لوحة شاشة لمس' }, look: { color: '#17191d', metalness: 0.4, roughness: 0.18 }, panel: 'touch', available: true },
  // Handrails
  { id: 'HR-101', category: 'handrails', name: { en: 'Stainless Steel', ar: 'ستانلس ستيل' }, look: { color: '#cfd2d6', metalness: 1, roughness: 0.18 }, available: true },
  { id: 'HR-102', category: 'handrails', name: { en: 'Gold', ar: 'ذهبي' }, look: { color: '#dfbd7c', metalness: 1, roughness: 0.16 }, available: true },
  { id: 'HR-103', category: 'handrails', name: { en: 'Black', ar: 'أسود' }, look: { color: '#1a1b1e', metalness: 0.6, roughness: 0.35 }, available: true },
  { id: 'HR-104', category: 'handrails', name: { en: 'Bronze', ar: 'برونزي' }, look: { color: '#8c6542', metalness: 1, roughness: 0.24 }, available: true },
  // Lighting
  { id: 'LT-270', category: 'lighting', name: { en: 'Amber Ambience', ar: 'إضاءة كهرمانية' }, look: { ...plain, color: '#ffc88a' }, kelvin: 2700, available: true },
  { id: 'LT-300', category: 'lighting', name: { en: 'Warm White', ar: 'أبيض دافئ' }, look: { ...plain, color: '#ffdfb8' }, kelvin: 3000, available: true },
  { id: 'LT-400', category: 'lighting', name: { en: 'Neutral White', ar: 'أبيض محايد' }, look: { ...plain, color: '#fff3e4' }, kelvin: 4000, available: true },
  { id: 'LT-600', category: 'lighting', name: { en: 'Cool Daylight', ar: 'ضوء نهاري بارد' }, look: { ...plain, color: '#e8f0ff' }, kelvin: 6000, available: true },
  // Accessories
  { id: 'AC-101', category: 'accessories', name: { en: 'Half-Height Mirror', ar: 'مرآة نصفية' }, look: { ...plain, color: '#eef1f3' }, accessory: 'mirrorHalf', available: true },
  { id: 'AC-102', category: 'accessories', name: { en: 'Full-Height Mirror', ar: 'مرآة كاملة الارتفاع' }, look: { ...plain, color: '#eef1f3' }, accessory: 'mirrorFull', available: true },
  { id: 'AC-201', category: 'accessories', name: { en: 'Metal Skirting', ar: 'وزرة معدنية' }, look: { ...plain, color: '#b9bcc1' }, accessory: 'skirting', available: true },
  { id: 'AC-301', category: 'accessories', name: { en: 'Information Screen', ar: 'شاشة معلومات' }, look: { ...plain, color: '#17191d' }, accessory: 'screen', available: true },
  { id: 'AC-302', category: 'accessories', name: { en: 'Security Camera', ar: 'كاميرا مراقبة' }, look: { ...plain, color: '#222429' }, accessory: 'camera', available: true },
]

export const CATEGORIES: { id: CategoryId; name: Text; short: Text }[] = [
  { id: 'walls', name: { en: 'Walls', ar: 'الجدران' }, short: { en: 'Walls', ar: 'الجدران' } },
  { id: 'doors', name: { en: 'Doors', ar: 'الأبواب' }, short: { en: 'Doors', ar: 'الأبواب' } },
  { id: 'ceiling', name: { en: 'Ceiling', ar: 'السقف' }, short: { en: 'Ceiling', ar: 'السقف' } },
  { id: 'flooring', name: { en: 'Flooring', ar: 'الأرضية' }, short: { en: 'Floor', ar: 'الأرضية' } },
  { id: 'panel', name: { en: 'Control Panel', ar: 'لوحة التحكم' }, short: { en: 'Panel', ar: 'التحكم' } },
  { id: 'handrails', name: { en: 'Handrails', ar: 'الدرابزين' }, short: { en: 'Rails', ar: 'الدرابزين' } },
  { id: 'lighting', name: { en: 'Lighting', ar: 'الإضاءة' }, short: { en: 'Light', ar: 'الإضاءة' } },
  { id: 'accessories', name: { en: 'Accessories', ar: 'الإكسسوارات' }, short: { en: 'Extras', ar: 'إضافات' } },
]

export const FINISHES: { id: SurfaceFinish; name: Text; roughness: number }[] = [
  { id: 'standard', name: { en: 'As supplied', ar: 'كما هو' }, roughness: 1 },
  { id: 'polished', name: { en: 'Polished', ar: 'لامع' }, roughness: 0.35 },
  { id: 'satin', name: { en: 'Satin', ar: 'ساتان' }, roughness: 1.5 },
  { id: 'matte', name: { en: 'Matte', ar: 'مطفي' }, roughness: 2.6 },
]

export const TINTS: { hex: string; name: Text }[] = [
  { hex: '#f2d9b0', name: { en: 'Champagne', ar: 'شامبين' } },
  { hex: '#d9a27e', name: { en: 'Copper', ar: 'نحاسي' } },
  { hex: '#9db4c8', name: { en: 'Steel blue', ar: 'أزرق فولاذي' } },
  { hex: '#a9b8a4', name: { en: 'Sage', ar: 'أخضر هادئ' } },
  { hex: '#8d9096', name: { en: 'Graphite', ar: 'جرافيت' } },
]

export const TEXTURES = ['brushed', 'marble-white', 'marble-black', 'granite-dark', 'stone-beige', 'oak-dark', 'wood-light'] as const

export const ACCESSORY_IDS: AccessoryId[] = ['mirrorHalf', 'mirrorFull', 'skirting', 'screen', 'camera']

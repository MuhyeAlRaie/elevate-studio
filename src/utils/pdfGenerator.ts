import type { jsPDF } from 'jspdf'
import { FACTORY } from '../data/companies'
import { FINISHES } from '../data/materials'
import { COP, doorSize } from '../three/geometry'
import type { CabinModel, Company, Design, Lang, Material, PartId } from '../types'
import { formatDate, pick } from './i18n'
import { drawLogo, loadLogo } from './logo'

const PAGE = { w: 210, h: 297, m: 16 }
const INK = '#1c1f23', STEEL = '#5c636c', LINE = '#d9dde1', GILT = '#7d5f28'
const hasArabic = (s: string) => /[\u0600-\u06ff\u0750-\u077f\ufb50-\ufeff]/.test(s)
const ARABIC_FONT = '"IBM Plex Sans Arabic", "Segoe UI", Tahoma, sans-serif'

interface TextOpts { size?: number; bold?: boolean; color?: string; align?: 'start' | 'center' | 'end'; max?: number }

/**
 * Thin drawing layer over jsPDF. Coordinates are written for a left-to-right
 * page and mirrored for Arabic. PDF core fonts have no Arabic glyphs, so Arabic
 * strings are shaped by the browser and placed as high-resolution images.
 */
class Sheet {
  constructor(readonly doc: jsPDF, readonly rtl: boolean) {}

  x(x: number, w = 0) { return this.rtl ? PAGE.w - x - w : x }

  rect(x: number, y: number, w: number, h: number, fill?: string, stroke?: string, width = 0.2) {
    if (fill) this.doc.setFillColor(fill)
    if (stroke) { this.doc.setDrawColor(stroke); this.doc.setLineWidth(width) }
    this.doc.rect(this.x(x, w), y, w, h, fill && stroke ? 'FD' : fill ? 'F' : 'S')
  }

  rule(x: number, y: number, w: number, color = LINE, width = 0.2) {
    this.doc.setDrawColor(color); this.doc.setLineWidth(width)
    this.doc.line(this.x(x, w), y, this.x(x, w) + w, y)
  }

  image(data: string | HTMLCanvasElement, x: number, y: number, w: number, h: number, type = 'PNG') {
    this.doc.addImage(data, type, this.x(x, w), y, w, h, undefined, 'FAST')
  }

  /** Draws text with its baseline at y and returns the number of lines used. */
  text(value: string, x: number, y: number, { size = 9.5, bold = false, color = INK, align = 'start', max }: TextOpts = {}): number {
    const { doc } = this
    const lineHeight = size * 0.3528 * 1.4
    const flip = this.rtl ? { start: 'right', end: 'left', center: 'center' } as const : { start: 'left', end: 'right', center: 'center' } as const
    const px = this.x(x)
    if (!hasArabic(value)) {
      doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(size); doc.setTextColor(color)
      const lines = max ? (doc.splitTextToSize(value, max) as string[]) : [value]
      lines.forEach((l, i) => doc.text(l, px, y + i * lineHeight, { align: flip[align] }))
      return lines.length
    }
    const S = 14 // canvas pixels per millimetre
    const c = document.createElement('canvas')
    const g = c.getContext('2d')!
    const font = `${bold ? 600 : 400} ${size * 0.3528 * S}px ${ARABIC_FONT}`
    g.font = font
    const lines: string[] = []
    let line = ''
    for (const word of value.split(/\s+/)) {
      const next = line ? `${line} ${word}` : word
      if (max && line && g.measureText(next).width > max * S) { lines.push(line); line = word } else line = next
    }
    lines.push(line)
    lines.forEach((l, i) => {
      g.font = font
      const w = Math.ceil(g.measureText(l).width) + 8
      c.width = w; c.height = Math.ceil(lineHeight * S * 1.25)
      g.font = font; g.fillStyle = color; g.direction = 'rtl'; g.textAlign = 'right'; g.textBaseline = 'alphabetic'
      g.fillText(l, w - 4, c.height * 0.7)
      const wm = w / S, hm = c.height / S
      const left = flip[align] === 'left' ? px : flip[align] === 'right' ? px - wm : px - wm / 2
      doc.addImage(c.toDataURL('image/png'), 'PNG', left, y + i * lineHeight - hm * 0.7, wm, hm, undefined, 'FAST')
    })
    return lines.length
  }
}

const loadImage = (src: string) => new Promise<HTMLImageElement | null>((resolve) => {
  const img = new Image(); img.onload = () => resolve(img); img.onerror = () => resolve(null); img.src = src
})

async function swatch(m: Material, tint: string | null): Promise<string> {
  const c = document.createElement('canvas'); c.width = 160; c.height = 100
  const g = c.getContext('2d')!
  g.fillStyle = m.look.color; g.fillRect(0, 0, 160, 100)
  if (m.look.texture) {
    const img = await loadImage(`${import.meta.env.BASE_URL}textures/${m.look.texture === 'brushed' ? 'brushed-tint' : m.look.texture}.jpg`)
    if (img) { g.globalCompositeOperation = 'multiply'; g.drawImage(img, 0, 0, 640, 400, 0, 0, 160, 100) }
  }
  if (tint) { g.globalCompositeOperation = 'multiply'; g.fillStyle = tint; g.fillRect(0, 0, 160, 100) }
  g.globalCompositeOperation = 'source-over'
  if (m.look.metalness > 0.5 && !m.accessory) {
    const s = g.createLinearGradient(0, 0, 160, 40)
    s.addColorStop(0, 'rgba(0,0,0,.2)'); s.addColorStop(0.35, 'rgba(255,255,255,.45)'); s.addColorStop(0.75, 'rgba(0,0,0,.18)'); s.addColorStop(1, 'rgba(255,255,255,.25)')
    g.fillStyle = s; g.fillRect(0, 0, 160, 100)
  }
  return c.toDataURL('image/png')
}

export interface PdfInput {
  design: Design
  company: Company
  model: CabinModel
  materials: Material[]
  lang: Lang
  /** Renders captured from the 3D view; `side` is optional. */
  main: string | null
  side?: string | null
}

export async function generatePdf({ design, company, model, materials, lang, main, side }: PdfInput): Promise<string> {
  const { jsPDF: PDF } = await import('jspdf')
  await Promise.all([
    document.fonts?.load(`400 16px "IBM Plex Sans Arabic"`, 'مصعد'), document.fonts?.load(`600 16px "IBM Plex Sans Arabic"`, 'مصعد'),
    company.logoImage ? loadLogo(company.logoImage).catch(() => null) : null,
  ])
  const L = (en: string, ar: string) => (lang === 'ar' ? ar : en)
  const doc = new PDF({ unit: 'mm', format: 'a4', compress: true })
  const s = new Sheet(doc, lang === 'ar')
  const { m } = PAGE
  const inner = PAGE.w - m * 2
  const { config } = design
  const { width, depth, height } = config.dims
  const project = pick(lang, design.projectName)
  const title = L('Cabin design specification', 'مواصفات تصميم الكابينة')
  doc.setProperties({ title: `${design.id} ${title}`, author: pick('en', company.name), creator: 'Elevate Studio' })

  const logo = document.createElement('canvas'); logo.width = logo.height = 256
  drawLogo(logo.getContext('2d')!, company, 0, 0, 256, company.primary)

  const header = () => {
    s.rect(0, 0, PAGE.w, 3, company.primary)
    s.rect(0, 3, PAGE.w, 0.8, company.secondary)
    s.image(logo, m, 11, 10, 10)
    s.text(pick(lang, company.name), m + 13.5, 15.6, { size: 12, bold: true })
    s.text(`${L('Supplied by', 'التوريد من')} ${pick(lang, FACTORY.full)}`, m + 13.5, 20.4, { size: 8, color: STEEL })
    s.text('ELEVATE STUDIO', PAGE.w - m, 15.6, { size: 10, bold: true, align: 'end' })
    s.text(title, PAGE.w - m, 20.4, { size: 8, color: STEEL, align: 'end' })
    s.rule(m, 26, inner)
  }
  const heading = (t: string, y: number) => { s.text(t, m, y, { size: 13, bold: true }); s.rule(m, y + 3, inner, company.secondary, 0.5) }

  // ---- Page 1: identity and visualisation ----
  header()
  const lines = s.text(project, m, 40, { size: 22, bold: true, max: inner })
  let y = 40 + (lines - 1) * 11 + 9
  const customer = pick(lang, design.customer) || L('Not provided', 'غير محدد')
  const location = pick(lang, design.location) || L('Not provided', 'غير محدد')
  const meta: [string, string][] = [
    [L('Design ID', 'رقم التصميم'), design.id], [L('Revision', 'المراجعة'), String(design.revision).padStart(2, '0')], [L('Date', 'التاريخ'), formatDate(new Date().toISOString(), lang)],
    [L('Customer', 'العميل'), customer], [L('Location', 'الموقع'), location], [L('Cabin model', 'طراز الكابينة'), `${pick(lang, model.name)} (${model.code})`],
  ]
  const col = inner / 3
  let rowLines = 1
  meta.forEach(([k, v], i) => {
    const cx = m + (i % 3) * col
    const cy = y + Math.floor(i / 3) * 14
    s.text(k, cx, cy, { size: 8, color: STEEL })
    const n = s.text(v, cx, cy + 5, { size: 10, bold: true, max: col - 5 })
    if (i >= 3) rowLines = Math.max(rowLines, n)
  })
  y += 28 + (rowLines - 1) * 5
  const boxH = PAGE.h - 34 - y
  if (main) {
    const mw = side ? inner * 0.62 : inner
    const fit = async (src: string, x: number, w: number, h: number) => {
      const img = await loadImage(src); if (!img) return
      // Crop to the frame so the picture is never stretched.
      const c = document.createElement('canvas'); const k = 1500 / Math.max(w, h); c.width = w * k; c.height = h * k
      const scale = Math.max(c.width / img.width, c.height / img.height)
      const g = c.getContext('2d')!; g.fillStyle = '#e4e7ea'; g.fillRect(0, 0, c.width, c.height)
      g.drawImage(img, (c.width - img.width * scale) / 2, (c.height - img.height * scale) / 2, img.width * scale, img.height * scale)
      s.image(c.toDataURL('image/jpeg', 0.9), x, y, w, h, 'JPEG')
    }
    const h = Math.min(boxH, mw * (side ? 1.42 : 1.1))
    await fit(main, m, mw, h)
    if (side) await fit(side, m + mw + 4, inner - mw - 4, h)
    s.text(L('Rendered from the interactive 3D model. Colours are indicative.', 'صورة من النموذج ثلاثي الأبعاد التفاعلي. الألوان استرشادية.'), m, y + h + 5, { size: 8, color: STEEL })
  }

  // ---- Page 2: materials and components ----
  doc.addPage(); header()
  heading(L('Materials and components', 'المواد والمكونات'), 38)
  const cols = [m, m + 20, m + 66, m + 128, m + 152]
  y = 48
  ;[L('Sample', 'العينة'), L('Component', 'المكوّن'), L('Material', 'المادة'), L('Material ID', 'رقم المادة'), L('Finish', 'التشطيب')].forEach((h, i) => s.text(h, cols[i], y, { size: 8, color: STEEL }))
  s.rule(m, y + 2.5, inner); y += 4
  const names: Record<PartId, string> = {
    wallRear: L('Rear wall', 'الجدار الخلفي'), wallLeft: L('Left wall', 'الجدار الأيسر'), wallRight: L('Right wall', 'الجدار الأيمن'),
    doors: L('Doors and entrance', 'الأبواب والمدخل'), floor: L('Floor', 'الأرضية'), ceiling: L('Ceiling', 'السقف'),
    panel: L('Control panel', 'لوحة التحكم'), handrail: L('Handrail', 'الدرابزين'), lighting: L('Lighting', 'الإضاءة'),
  }
  const order: PartId[] = ['wallRear', 'wallLeft', 'wallRight', 'doors', 'floor', 'ceiling', 'panel', 'handrail', 'lighting']
  const list: { name: string; m: Material | undefined; id: string; finish: string; tint: string | null }[] = order.map((p) => {
    const f = config.parts[p]
    const mat = materials.find((x) => x.id === f.materialId)
    const finish = p === 'lighting' ? `${mat?.kelvin ?? ''} K, ${Math.round(config.brightness * 100)}%`
      : [pick(lang, FINISHES.find((x) => x.id === f.finish)!.name), f.tint?.toUpperCase()].filter(Boolean).join(', ')
    return { name: names[p], m: mat, id: f.materialId, finish, tint: f.tint }
  })
  materials.filter((x) => x.accessory && config.accessories[x.accessory]).forEach((x) =>
    list.push({ name: L('Accessory', 'إكسسوار'), m: x, id: x.id, finish: L('As supplied', 'كما هو'), tint: null }))
  for (const r of list) {
    if (r.m) s.image(await swatch(r.m, r.tint), cols[0], y + 1.5, 15, 9)
    s.rect(cols[0], y + 1.5, 15, 9, undefined, LINE)
    s.text(r.name, cols[1], y + 7, { bold: true, max: 44 })
    s.text(r.m ? pick(lang, r.m.name) : L('Unavailable', 'غير متاح'), cols[2], y + 7, { max: 60 })
    s.text(r.id, cols[3], y + 7)
    s.text(r.finish, cols[4], y + 7, { size: 9, max: inner - 152 + m - 0 })
    y += 12.5; s.rule(m, y, inner)
  }

  // ---- Page 3: dimensions ----
  doc.addPage(); header()
  heading(L('Dimensions and project specification', 'الأبعاد ومواصفات المشروع'), 38)
  const k = 0.034
  const door = doorSize(width / 1000, height / 1000)
  // Drawings are never mirrored: the control panel stays on the correct side in both languages.
  const g2 = new Sheet(doc, false)
  const drawing = (title: string, left: number, top: number, w: number, h: number, kind: 'plan' | 'front') => {
    const W = w * k, Hh = h * k, t = 55 * k
    const x = s.rtl ? PAGE.w - left - W + 6 : left
    s.text(title, left - 14, 48, { size: 9.5, bold: true })
    g2.rect(x - t, top - t, W + t * 2, Hh + t * 2, '#3a3e44'); g2.rect(x, top, W, Hh, '#ffffff')
    const dw = door.width * 1000 * k
    if (kind === 'plan') {
      g2.rect(x + (W - dw) / 2, top + Hh, dw, t, '#ffffff'); g2.rect(x + (W - dw) / 2, top + Hh + t * 0.4, dw / 2 - 0.2, t * 0.3, '#3a3e44'); g2.rect(x + W / 2 + 0.2, top + Hh + t * 0.4, dw / 2 - 0.2, t * 0.3, '#3a3e44')
      const g = 130 * k, o = 62 * k
      g2.rect(x + g, top + o, W - g * 2, 1, GILT); g2.rect(x + o, top + g, 1, Hh - g * 2, GILT); g2.rect(x + W - o - 1, top + g, 1, Hh - (COP.inset * 1000 + 215) * k - g, GILT)
      g2.rect(x + W - 1.2, top + Hh - (COP.inset * 1000 + 125) * k, 1.2, 250 * k, INK)
    } else {
      const dh = door.height * 1000 * k
      g2.rect(x + (W - dw) / 2, top + Hh - dh, dw, dh, '#f2f4f5', '#3a3e44', 0.35); g2.rect(x + W / 2 - 0.15, top + Hh - dh, 0.3, dh, '#3a3e44')
    }
    const by = top + Hh + 9, lx = x - 8
    g2.rule(x, by, W, GILT, 0.3); g2.rect(x, by - 1.5, 0.3, 3, GILT); g2.rect(x + W - 0.3, by - 1.5, 0.3, 3, GILT)
    g2.text(`${w} mm`, x + W / 2, by + 5, { align: 'center' })
    g2.rect(lx, top, 0.3, Hh, GILT); g2.rect(lx - 1.5, top, 3, 0.3, GILT); g2.rect(lx - 1.5, top + Hh - 0.3, 3, 0.3, GILT)
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(INK)
    doc.text(`${h} mm`, lx - 2.5, top + Hh / 2 + 7, { angle: 90 })
  }
  drawing(L('Plan', 'المسقط الأفقي'), m + 14, 58, width, depth, 'plan')
  drawing(L('Front elevation', 'الواجهة الأمامية'), m + inner / 2 + 14, 58, width, height, 'front')

  y = 58 + 2500 * k + 26
  const spec: [string, string][] = [
    [L('Clear width', 'العرض الصافي'), `${width} mm`], [L('Clear depth', 'العمق الصافي'), `${depth} mm`], [L('Clear height', 'الارتفاع الصافي'), `${height} mm`],
    [L('Floor area', 'مساحة الأرضية'), `${((width * depth) / 1e6).toFixed(2)} m²`],
    [L('Door opening shown', 'فتحة الباب المعروضة'), `${Math.round(door.width * 1000)} x ${Math.round(door.height * 1000)} mm`],
    [L('Door type', 'نوع الباب'), L('Two-panel, centre opening', 'درفتان بفتح مركزي')],
    [L('Panel layout', 'توزيع الألواح'), pick(lang, model.tagline)],
    [L('Design reference', 'مرجع التصميم'), `${design.id} / R${String(design.revision).padStart(2, '0')}`],
  ]
  spec.forEach(([a, b], i) => {
    const cx = m + (i % 2) * (inner / 2 + 3), w = inner / 2 - 3, cy = y + Math.floor(i / 2) * 9
    s.text(a, cx, cy, { size: 9, color: STEEL }); s.text(b, cx + w, cy, { size: 9.5, bold: true, align: 'end' }); s.rule(cx, cy + 3, w)
  })
  y += 44
  s.rect(m, y, inner, 21, '#fbf3e2')
  s.text(L('Demonstration document', 'مستند توضيحي'), m + 5, y + 7, { bold: true, color: '#6b4e17' })
  s.text(L('Dimensions, material IDs and drawings are sample values from a concept demo. They are not certified manufacturing specifications and must not be used for production.',
    'الأبعاد وأرقام المواد والرسومات قيم نموذجية من عرض تجريبي، وليست مواصفات تصنيع معتمدة ولا يجوز استخدامها في الإنتاج.'), m + 5, y + 12, { size: 8.5, color: '#6b4e17', max: inner - 10 })

  const pages = doc.getNumberOfPages()
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i)
    s.rule(m, PAGE.h - 15, inner)
    s.text(`${design.id}  |  ${L('Demonstration only, not for manufacture', 'للعرض فقط، غير مخصص للتصنيع')}`, m, PAGE.h - 10, { size: 8, color: STEEL })
    s.text(`${i} / ${pages}`, PAGE.w - m, PAGE.h - 10, { size: 8, color: STEEL, align: 'end' })
  }
  const file = `${design.id}-R${String(design.revision).padStart(2, '0')}.pdf`
  doc.save(file)
  return file
}

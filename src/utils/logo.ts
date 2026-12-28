import type { Company, LogoShape } from '../types'

/** Placeholder marks drawn in a 32 x 32 box, shared by the interface, the 3D cabin and the PDF. */
export const LOGO_PATHS: Record<LogoShape, string> = {
  shaft: 'M4 3h10.5v26H4zM17.5 3H28v26H17.5zM8 13l1.3-3 1.2 3zM21.4 18l1.3 3 1.2-3z',
  arrow: 'M16 2 29 15h-7v5H10v-5H3zM10 23h12v2.6H10zM10 28h12v2H10z',
  hex: 'M16 1.5 28.6 8.7v14.6L16 30.5 3.4 23.3V8.7zM16 7.3 8.4 11.7v8.6L16 24.7l7.6-4.4v-8.6z',
  ring: 'M16 2a14 14 0 1 1 0 28 14 14 0 0 1 0-28zM16 7a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM14 11h4v10h-4z',
}

const images = new Map<string, HTMLImageElement>()
export function loadLogo(src: string): Promise<HTMLImageElement> {
  const hit = images.get(src)
  if (hit?.complete) return Promise.resolve(hit)
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => { images.set(src, img); resolve(img) }
    img.onerror = reject
    img.src = src
  })
}

/** Draws the company mark into a canvas square. Uploaded logos must be loaded with `loadLogo` first. */
export function drawLogo(g: CanvasRenderingContext2D, company: Company, x: number, y: number, size: number, color: string) {
  const img = company.logoImage ? images.get(company.logoImage) : undefined
  if (img) {
    const k = size / Math.max(img.width, img.height)
    g.drawImage(img, x + (size - img.width * k) / 2, y + (size - img.height * k) / 2, img.width * k, img.height * k)
    return
  }
  g.save()
  g.translate(x, y); g.scale(size / 32, size / 32)
  g.fillStyle = color
  g.fill(new Path2D(LOGO_PATHS[company.logoShape]), 'evenodd')
  g.restore()
}

/** Dark or light text, whichever reads better on the given colour. */
export function inkOn(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.36 ? '#1b1e22' : '#ffffff'
}

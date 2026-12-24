/**
 * Turns pixels (RGBA bytes) into a dark page colour that belongs with the picture.
 * Colourful pixels count for more, so a red coat wins over a grey sky.
 */
export function tintFrom(pixels: ArrayLike<number>): string {
  let red = 0
  let green = 0
  let blue = 0
  let total = 0
  for (let i = 0; i + 3 < pixels.length; i += 4) {
    const [r, g, b] = [pixels[i]!, pixels[i + 1]!, pixels[i + 2]!]
    const weight = 8 + Math.max(r, g, b) - Math.min(r, g, b)
    red += r * weight
    green += g * weight
    blue += b * weight
    total += weight
  }
  if (total === 0) return 'hsl(0 0% 9%)'

  const [r, g, b] = [red / total / 255, green / total / 255, blue / total / 255]
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const spread = max - min
  const lightness = (max + min) / 2
  let hue = 0
  let saturation = 0
  if (spread > 0) {
    saturation = spread / (1 - Math.abs(2 * lightness - 1))
    if (max === r) hue = ((g - b) / spread + 6) % 6
    else if (max === g) hue = (b - r) / spread + 2
    else hue = (r - g) / spread + 4
  }
  // The lightness is fixed so white text is readable on every show's colour.
  return `hsl(${Math.round(hue * 60)} ${Math.round(Math.min(saturation, 0.45) * 100)}% 10%)`
}

const SAMPLE_SIZE = 24

/** The image must be loaded with crossOrigin set. Returns null if its pixels can't be read. */
export function tintOfImage(image: HTMLImageElement): string | null {
  const canvas = document.createElement('canvas')
  canvas.width = SAMPLE_SIZE
  canvas.height = SAMPLE_SIZE
  const context = canvas.getContext('2d')
  if (!context) return null
  try {
    context.drawImage(image, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE)
    return tintFrom(context.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE).data)
  } catch {
    return null
  }
}

let defaultThemeColor: string | undefined

/** Colours the page, and the phone's status bar with it. Null goes back to the usual colour. */
export function setPageTint(tint: string | null): void {
  const { style } = document.documentElement
  if (tint) style.setProperty('--tint', tint)
  else style.removeProperty('--tint')

  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (!meta) return
  defaultThemeColor ??= meta.content
  meta.content = tint ?? defaultThemeColor
}

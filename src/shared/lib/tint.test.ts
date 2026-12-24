import { expect, it } from 'vitest'
import { tintFrom } from './tint'

it('keeps the hue of the picture but makes it dark', () => {
  expect(tintFrom([200, 40, 40, 255])).toBe('hsl(0 45% 10%)')
})

it('lets a little colour outweigh a lot of grey', () => {
  const grey = Array.from({ length: 6 }, () => [120, 120, 120, 255]).flat()
  expect(tintFrom([...grey, 20, 60, 220, 255])).toMatch(/^hsl\(2[23]\d /)
})

it('handles grey and empty pictures', () => {
  expect(tintFrom([90, 90, 90, 255])).toBe('hsl(0 0% 10%)')
  expect(tintFrom([])).toBe('hsl(0 0% 9%)')
})

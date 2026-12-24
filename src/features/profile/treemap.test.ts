import { expect, it } from 'vitest'
import { treemap } from './treemap'

it('gives every item an area that matches its share', () => {
  const sizes = [50, 25, 15, 7, 3]
  const tiles = treemap(sizes, (size) => size, 1.6)
  expect(tiles.map((tile) => tile.item)).toEqual(sizes)
  for (const { item, width, height } of tiles) {
    expect((width * height) / 100).toBeCloseTo(item)
  }
})

it('leaves out items with no size', () => {
  expect(treemap([4, 0], (size) => size, 1)).toEqual([
    { item: 4, x: 0, y: 0, width: 100, height: 100 },
  ])
  expect(treemap([], (size: number) => size, 1)).toEqual([])
})

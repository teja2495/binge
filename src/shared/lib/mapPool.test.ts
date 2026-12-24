import { expect, it } from 'vitest'
import { mapPool } from './mapPool'

const items = [1, 2, 3, 4, 5, 6]
const tick = () => new Promise((resolve) => setTimeout(resolve, 1))

it('keeps the order and never exceeds the limit', async () => {
  let active = 0
  let most = 0
  const doubled = await mapPool(items, 2, async (item) => {
    most = Math.max(most, ++active)
    await tick()
    active--
    return item * 2
  })
  expect(doubled).toEqual([2, 4, 6, 8, 10, 12])
  expect(most).toBe(2)
})

it('starts nothing new once stopped or failed', async () => {
  const started: number[] = []
  await mapPool(items, 2, async (item) => void (started.push(item), await tick()), () => started.length >= 2)
  expect(started).toEqual([1, 2])

  started.length = 0
  await expect(
    mapPool(items, 2, async (item) => {
      started.push(item)
      await tick()
      throw new Error('offline')
    }),
  ).rejects.toThrow('offline')
  await tick()
  expect(started).toEqual([1, 2])
})

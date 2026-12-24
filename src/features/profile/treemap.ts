export interface Tile<T> {
  item: T
  /** Position and size as percentages of the whole. */
  x: number
  y: number
  width: number
  height: number
}

/**
 * Splits a rectangle so each item's area matches its share of the total.
 * `items` must be sorted largest first. `aspect` is the rectangle's width / height.
 */
export function treemap<T>(items: T[], sizeOf: (item: T) => number, aspect: number): Tile<T>[] {
  const tiles: Tile<T>[] = []
  const sum = (list: T[]) => list.reduce((total, item) => total + sizeOf(item), 0)

  function place(list: T[], x: number, y: number, width: number, height: number) {
    if (list.length === 0) return
    if (list.length === 1) {
      tiles.push({ item: list[0]!, x, y, width, height })
      return
    }
    const total = sum(list)
    let count = 1
    let size = sizeOf(list[0]!)
    // Add items while doing so brings the first group closer to half.
    while (count < list.length - 1 && size + sizeOf(list[count]!) / 2 < total / 2) {
      size += sizeOf(list[count]!)
      count++
    }
    const share = size / total
    const [first, rest] = [list.slice(0, count), list.slice(count)]
    if (width * aspect > height) {
      place(first, x, y, width * share, height)
      place(rest, x + width * share, y, width * (1 - share), height)
    } else {
      place(first, x, y, width, height * share)
      place(rest, x, y + height * share, width, height * (1 - share))
    }
  }

  place(items.filter((item) => sizeOf(item) > 0), 0, 0, 100, 100)
  return tiles
}

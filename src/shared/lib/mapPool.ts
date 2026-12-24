/**
 * Runs `task` for every item, at most `size` at once, and keeps the order.
 * Nothing new starts once a task fails or `isStopped` returns true; items that
 * never ran are left out of the result.
 */
export async function mapPool<T, R>(
  items: T[],
  size: number,
  task: (item: T) => Promise<R>,
  isStopped: () => boolean = () => false,
): Promise<R[]> {
  const results: R[] = []
  let next = 0
  let hasFailed = false
  async function work() {
    while (next < items.length && !hasFailed && !isStopped()) {
      const index = next++
      try {
        results[index] = await task(items[index]!)
      } catch (error) {
        hasFailed = true
        throw error
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, work))
  return results
}

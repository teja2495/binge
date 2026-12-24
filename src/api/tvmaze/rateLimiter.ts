/** Resolves after `ms`, or rejects as soon as `signal` aborts. */
export function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason)
    const onAbort = () => {
      clearTimeout(timer)
      reject(signal?.reason)
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

/** Sliding-window limiter: at most `limit` calls start in any `windowMs`. */
export class RateLimiter {
  private starts: number[] = []

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
  ) {}

  async acquire(signal?: AbortSignal): Promise<void> {
    for (;;) {
      signal?.throwIfAborted()
      const now = Date.now()
      this.starts = this.starts.filter((start) => now - start < this.windowMs)
      const oldest = this.starts[0]
      if (this.starts.length < this.limit || oldest === undefined) {
        this.starts.push(now)
        return
      }
      await sleep(oldest + this.windowMs - now, signal)
    }
  }
}

import { RateLimiter, sleep } from './rateLimiter'

const BASE_URL = 'https://api.tvmaze.com'
const MAX_RATE_LIMIT_RETRIES = 3

// TVmaze allows at least 20 calls every 10 seconds per IP. Stay just under it.
const limiter = new RateLimiter(18, 10_000)

export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`TVmaze responded with ${status}`)
    this.name = 'ApiError'
  }
}

export async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    await limiter.acquire(signal)
    const response = await fetch(BASE_URL + path, { signal })
    if (response.ok) return (await response.json()) as T
    if (response.status !== 429 || attempt >= MAX_RATE_LIMIT_RETRIES) {
      throw new ApiError(response.status)
    }
    await sleep(2_000 * (attempt + 1), signal)
  }
}

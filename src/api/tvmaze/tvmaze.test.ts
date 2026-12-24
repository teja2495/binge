import { afterEach, expect, it, vi } from 'vitest'
import { htmlToText, toArtwork } from './mappers'
import { RateLimiter } from './rateLimiter'

afterEach(() => vi.useRealTimers())

it('turns summary HTML into plain text', () => {
  expect(htmlToText('<p>Tom &amp; <b>Jerry</b></p><p>It&#39;s on.</p>')).toBe("Tom & Jerry It's on.")
  expect(htmlToText(null)).toBe('')
})

it('holds calls over the limit until the window passes', async () => {
  vi.useFakeTimers()
  const limiter = new RateLimiter(2, 1000)
  await limiter.acquire()
  await limiter.acquire()
  const third = vi.fn()
  void limiter.acquire().then(third)
  await vi.advanceTimersByTimeAsync(900)
  expect(third).not.toHaveBeenCalled()
  await vi.advanceTimersByTimeAsync(200)
  expect(third).toHaveBeenCalled()
})

it('stops waiting when the request is cancelled', async () => {
  const limiter = new RateLimiter(1, 60_000)
  await limiter.acquire()
  const controller = new AbortController()
  const waiting = limiter.acquire(controller.signal)
  controller.abort()
  await expect(waiting).rejects.toThrow()
})

const image = (type: string, url: string, width: number, height: number, main = false) => ({
  type,
  main,
  resolutions: { original: { url, width, height } },
})

it('picks a sharp landscape background, and the main poster', () => {
  const artwork = toArtwork([
    image('poster', 'teaser', 680, 1000),
    image('poster', 'main', 680, 1000, true),
    image('background', 'small', 640, 360),
    image('background', 'titled', 1920, 1080),
    image('background', 'clean', 1920, 1080),
  ])
  expect(artwork).toEqual({ background: 'clean', poster: 'main' })
  expect(toArtwork([image('background', 'small', 640, 360)]).background).toBe('small')
  expect(toArtwork([])).toEqual({ background: null, poster: null })
})

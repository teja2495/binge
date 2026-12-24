import { z } from 'zod'
import type { Entries } from '@/features/library/model/types'

/*
 * The exported file. Bump FILE_VERSION when its shape changes and convert older
 * versions in parseBackup, so people can always import an old file.
 */
const FILE_VERSION = 6

const count = z.number().int().nonnegative()
const id = z.string().regex(/^\d+$/)

const entrySchema = z.object({
  show: z.object({
    id: count,
    name: z.string(),
    genres: z.array(z.string()),
    status: z.string(),
    startYear: z.string().nullable(),
    endYear: z.string().nullable(),
    channel: z.string().nullable(),
    runtime: z.number().nonnegative().nullable(),
    poster: z.string().startsWith('https://static.tvmaze.com/').nullable().catch(null),
  }),
  wanted: z.boolean(),
  // Missing before version 4.
  started: z.boolean().default(false),
  // Missing before version 3.
  stopped: z.boolean().default(false),
  rating: z.number().int().min(1).max(5).nullable().default(null),
  // Missing before version 5.
  earlier: z.enum(['mark', 'leave']).nullable().default(null),
  watched: z.record(
    id,
    z.object({
      season: count,
      number: count.nullable(),
      minutes: z.number().nonnegative(),
      // Missing in version 1.
      times: z.number().int().positive().default(1),
      at: z.number().nonnegative(),
    }),
  ),
  airedCount: count.nullable(),
  // Missing before version 6. The next sync fills it in.
  unseenSince: z.number().nullable().default(null),
  addedAt: z.number().nonnegative(),
  syncedAt: z.number().nonnegative(),
})

const backupSchema = z.object({
  app: z.literal('binge'),
  version: z.literal([1, 2, 3, 4, 5, FILE_VERSION]).transform(() => FILE_VERSION),
  exportedAt: z.string(),
  profile: z.object({ name: z.string().max(40) }),
  library: z
    .record(id, entrySchema)
    .refine((library) =>
      Object.entries(library).every(([key, entry]) => key === String(entry.show.id)),
    ),
})

export type Backup = z.infer<typeof backupSchema>

export function createBackup(name: string, library: Entries, now = new Date()): Backup {
  return {
    app: 'binge',
    version: FILE_VERSION,
    exportedAt: now.toISOString(),
    profile: { name },
    library,
  }
}

/** Returns null when the text isn't a complete, valid Binge export. */
export function parseBackup(text: string): Backup | null {
  try {
    return backupSchema.safeParse(JSON.parse(text)).data ?? null
  } catch {
    return null
  }
}

import { z } from 'zod'
import type { Entries } from '@/features/library/model/types'

/*
 * The exported file. Bump FILE_VERSION when its shape changes and convert older
 * versions in parseBackup, so people can always import an old file.
 */
const FILE_VERSION = 1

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
  watched: z.record(
    id,
    z.object({
      season: count,
      number: count.nullable(),
      minutes: z.number().nonnegative(),
      at: z.number().nonnegative(),
    }),
  ),
  airedCount: count.nullable(),
  addedAt: z.number().nonnegative(),
  syncedAt: z.number().nonnegative(),
})

const backupSchema = z.object({
  app: z.literal('binge'),
  version: z.literal(FILE_VERSION),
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

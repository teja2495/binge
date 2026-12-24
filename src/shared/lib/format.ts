export const plural = (count: number, one: string, many = `${one}s`) =>
  `${count.toLocaleString()} ${count === 1 ? one : many}`

export interface Duration {
  days: number
  hours: number
  minutes: number
}

export function splitMinutes(total: number): Duration {
  return {
    days: Math.floor(total / 1440),
    hours: Math.floor((total % 1440) / 60),
    minutes: total % 60,
  }
}

/** "3d 4h", "2h 10m", "45m". Shows the two largest units. */
export function formatMinutes(total: number): string {
  const { days, hours, minutes } = splitMinutes(total)
  const parts = [days && `${days}d`, hours && `${hours}h`, minutes && `${minutes}m`].filter(Boolean)
  return parts.slice(0, 2).join(' ') || '0m'
}

/**
 * Years, months, days, hours and minutes, leaving out zeros. A year is 365 days and a
 * month is 30, so the last days of a year read as 12 months.
 */
export function exactUnits(total: number): [value: number, unit: string][] {
  const { days, hours, minutes } = splitMinutes(total)
  const daysLeft = days % 365
  const units: [number, string][] = [
    [Math.floor(days / 365), 'year'],
    [Math.floor(daysLeft / 30), 'month'],
    [daysLeft % 30, 'day'],
    [hours, 'hour'],
    [minutes, 'minute'],
  ]
  const shown = units.filter(([value]) => value > 0)
  return shown.length > 0 ? shown : [[0, 'minute']]
}

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' })

/** Formats a YYYY-MM-DD air date without shifting it into the viewer's time zone. */
export const formatDate = (date: string | null) =>
  date ? dateFormat.format(new Date(`${date}T00:00:00Z`)) : 'Date to be announced'

export function localDateKey(date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** "2019 to 2023", "Since 2022", "2020". */
export function formatYears(start: string | null, end: string | null, status: string): string | null {
  if (!start) return null
  if (end) return start === end ? start : `${start} to ${end}`
  return status === 'Running' ? `Since ${start}` : start
}

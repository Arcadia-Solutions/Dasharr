import { endOfDay, format, isValid, parseISO, startOfDay, subDays } from 'date-fns'
import type { GetUserStatsRequest } from './api-schema/api.ts'

export type Interval = 'day' | 'week' | 'month'
export type PeriodQuery = { period?: string; interval?: string; from?: string; to?: string }
export type Period = { period: number; interval: Interval; from: Date; to: Date }

export const PERIOD_PRESETS = [
  { label: 'Week', value: 7 },
  { label: 'Month', value: 30 },
  { label: 'Year', value: 365 },
  { label: 'All', value: 0 },
  { label: 'Custom', value: -1 },
]
const INTERVALS: Interval[] = ['day', 'week', 'month']
const DEFAULT_PERIOD = 30

export const formatQueryDate = (d: Date) => format(d, 'yyyy-MM-dd')

export const parsePeriod = (q: PeriodQuery, now: Date): Period => {
  const interval = INTERVALS.find((i) => i === q.interval) ?? 'day'
  let period = Number(q.period ?? DEFAULT_PERIOD)
  if (!PERIOD_PRESETS.some((p) => p.value === period)) period = DEFAULT_PERIOD
  if (period === -1) {
    const from = parseISO(q.from ?? '')
    const to = parseISO(q.to ?? '')
    if (isValid(from) && isValid(to) && from <= to) return { period, interval, from: startOfDay(from), to: endOfDay(to) }
    period = DEFAULT_PERIOD
  }
  const from = period === 0 ? new Date(0) : startOfDay(subDays(now, period))
  return { period, interval, from, to: endOfDay(now) }
}

export const toStatsRequest = (p: { from: Date; to: Date; interval: Interval }, indexerIds: number[]): GetUserStatsRequest => ({
  date_from: p.from.toISOString().slice(0, -1),
  date_to: p.to.toISOString().slice(0, -1),
  indexer_ids: indexerIds.join(','),
  interval: p.interval,
})

/**
 * Start of the day/week/month bucket a scrape belongs to, in UTC like the backend's Postgres date_trunc
 * (weeks start on Monday). Local time would split or merge buckets around the user's midnight.
 */
export const bucketStart = (scrapedAt: string, interval: Interval): number => {
  const d = new Date(scrapedAt)
  if (interval === 'month') return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)
  const day = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())
  return interval === 'week' ? day - ((d.getUTCDay() + 6) % 7) * 86_400_000 : day
}

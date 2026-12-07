import type { IndexerStats, UserProfileScrapedVec } from './api-schema/api.ts'
import { accentColor, bytesToReadable, negativeColor } from './helpers.ts'

export type MetricKey = keyof UserProfileScrapedVec
export type MetricFormat = 'bytes' | 'number' | 'ratio' | 'duration'
export type MetricGroup = 'Transfer' | 'Torrents' | 'Points' | 'Community' | 'Other'
export type MetricInfo = { label: string; group: MetricGroup; format: MetricFormat; icon: string }

export const METRIC_GROUPS: MetricGroup[] = ['Transfer', 'Torrents', 'Points', 'Community', 'Other']
export const GROUP_ICONS: Record<MetricGroup, string> = {
  Transfer: 'pi pi-arrow-right-arrow-left',
  Torrents: 'pi pi-file',
  Points: 'pi pi-gift',
  Community: 'pi pi-users',
  Other: 'pi pi-ellipsis-h',
}

export const METRICS: Partial<Record<MetricKey, MetricInfo>> = {
  uploaded: { label: 'Uploaded', group: 'Transfer', format: 'bytes', icon: 'pi pi-upload' },
  downloaded: { label: 'Downloaded', group: 'Transfer', format: 'bytes', icon: 'pi pi-download' },
  uploaded_real: { label: 'Uploaded (real)', group: 'Transfer', format: 'bytes', icon: 'pi pi-cloud-upload' },
  downloaded_real: { label: 'Downloaded (real)', group: 'Transfer', format: 'bytes', icon: 'pi pi-cloud-download' },
  ratio: { label: 'Ratio', group: 'Transfer', format: 'ratio', icon: 'pi pi-gauge' },
  seed_size: { label: 'Seed size', group: 'Transfer', format: 'bytes', icon: 'pi pi-database' },
  seeding: { label: 'Seeding', group: 'Torrents', format: 'number', icon: 'pi pi-arrow-circle-up' },
  leeching: { label: 'Leeching', group: 'Torrents', format: 'number', icon: 'pi pi-arrow-circle-down' },
  snatched: { label: 'Snatched', group: 'Torrents', format: 'number', icon: 'pi pi-check-circle' },
  uploaded_torrents: { label: 'Uploaded torrents', group: 'Torrents', format: 'number', icon: 'pi pi-file-arrow-up' },
  average_seed_time: { label: 'Average seed time', group: 'Torrents', format: 'duration', icon: 'pi pi-stopwatch' },
  bonus_points: { label: 'Bonus points', group: 'Points', format: 'number', icon: 'pi pi-star' },
  bonus_points_per_hour: { label: 'Bonus points / hour', group: 'Points', format: 'number', icon: 'pi pi-hourglass' },
  requests_filled: { label: 'Requests filled', group: 'Points', format: 'number', icon: 'pi pi-list-check' },
  requests_voted: { label: 'Requests voted', group: 'Points', format: 'number', icon: 'pi pi-thumbs-up' },
  posts: { label: 'Posts', group: 'Community', format: 'number', icon: 'pi pi-comments' },
  torrent_comments: { label: 'Torrent comments', group: 'Community', format: 'number', icon: 'pi pi-comment' },
  collages_contrib: { label: 'Collages contributed', group: 'Community', format: 'number', icon: 'pi pi-images' },
  collages_started: { label: 'Collages started', group: 'Community', format: 'number', icon: 'pi pi-image' },
  invited: { label: 'Invited', group: 'Community', format: 'number', icon: 'pi pi-user-plus' },
  groups: { label: 'Groups', group: 'Community', format: 'number', icon: 'pi pi-users' },
  rank_overall: { label: 'Rank: overall', group: 'Community', format: 'number', icon: 'pi pi-trophy' },
  rank_uploaded: { label: 'Rank: uploaded', group: 'Community', format: 'number', icon: 'pi pi-trophy' },
  rank_downloaded: { label: 'Rank: downloaded', group: 'Community', format: 'number', icon: 'pi pi-trophy' },
  rank_uploads: { label: 'Rank: uploads', group: 'Community', format: 'number', icon: 'pi pi-trophy' },
  rank_requests: { label: 'Rank: requests', group: 'Community', format: 'number', icon: 'pi pi-trophy' },
  rank_bounty: { label: 'Rank: bounty', group: 'Community', format: 'number', icon: 'pi pi-trophy' },
  rank_posts: { label: 'Rank: posts', group: 'Community', format: 'number', icon: 'pi pi-trophy' },
  rank_artists: { label: 'Rank: artists', group: 'Community', format: 'number', icon: 'pi pi-trophy' },
}

export const HIDDEN_METRICS: MetricKey[] = ['avatar', 'class', 'donor', 'paranoia_text', 'warned', 'required_ratio']

export const metricInfo = (key: MetricKey): MetricInfo => METRICS[key] ?? { label: key, group: 'Other', format: 'number', icon: 'pi pi-chart-line' }

export const numericSeries = (stats: IndexerStats, key: MetricKey): (number | null)[] => {
  const raw: unknown[] = stats.profile[key] ?? []
  return raw.map((v) => (typeof v === 'number' ? v : null))
}

export const displayableMetrics = (stats: IndexerStats): MetricKey[] =>
  (Object.keys(stats.profile) as MetricKey[]).filter((k) => !HIDDEN_METRICS.includes(k) && numericSeries(stats, k).some((v) => v !== null))

/** Change per interval: v[i] minus the previous non-null value. First point and nulls stay null. */
export const gains = (values: (number | null)[]): (number | null)[] => {
  let prev: number | null = null
  return values.map((v) => {
    if (v === null) return null
    const g = prev === null ? null : v - prev
    prev = v
    return g
  })
}

export const lastValue = (values: (number | null)[]): number | null => {
  const present = values.filter((v) => v !== null)
  return present.length ? present[present.length - 1] : null
}

/** Last minus first known value; null when nothing is stored at all. */
export const periodChange = (values: (number | null)[]): number | null => {
  const present = values.filter((v) => v !== null)
  if (present.length === 0) return null
  return present[present.length - 1] - present[0]
}

const formatDuration = (seconds: number) => {
  const d = Math.floor(seconds / 86400)
  const h = Math.floor((seconds % 86400) / 3600)
  return d > 0 ? `${d}d ${h}h` : `${h}h`
}

export const formatMetric = (key: MetricKey, value: number | null, signed = false): string => {
  if (value === null) return 'N/A'
  const abs = Math.abs(value)
  let text: string
  switch (metricInfo(key).format) {
    case 'bytes':
      text = bytesToReadable(abs)
      break
    case 'ratio':
      text = abs.toFixed(2)
      break
    case 'duration':
      text = formatDuration(abs)
      break
    default:
      text = abs.toLocaleString('en')
  }
  if (value < 0) return `−${text}`
  return signed && value > 0 ? `+${text}` : text
}

/** Ranks: a smaller number is a better place */
export const lowerIsBetter = (key: MetricKey) => key.startsWith('rank_')

/** 'good', 'bad' or '' (no change), for the .good/.bad colour classes */
export const trendClass = (key: MetricKey, change: number) => (change === 0 ? '' : change > 0 !== lowerIsBetter(key) ? 'good' : 'bad')

/** Column colours for per-interval changes: good changes in the accent colour */
export const trendColors = (key: MetricKey) =>
  lowerIsBetter(key) ? { color: negativeColor(), negativeColor: accentColor() } : { color: accentColor(), negativeColor: negativeColor() }

export const hasChange = (values: (number | null)[]): boolean => gains(values).some((g) => g !== null && g !== 0)

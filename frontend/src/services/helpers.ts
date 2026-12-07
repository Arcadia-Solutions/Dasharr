export const bytesToReadable = (bytes: number): string => {
  const units = ['B', 'KiB', 'MiB', 'GiB', 'TiB']
  let size = bytes
  let unitIndex = 0

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024
    unitIndex++
  }

  return `${size.toFixed(unitIndex === 0 ? 0 : 2)} ${units[unitIndex]}`
}
export const timeAgo = (date: string | null) => {
  if (date === null) {
    return 'Never'
  }
  const diff = (Date.now() - new Date(date).getTime()) / 1000
  return diff < 60
    ? `${Math.floor(diff)}s ago`
    : diff < 3600
      ? `${Math.floor(diff / 60)}m ago`
      : diff < 86400
        ? `${Math.floor(diff / 3600)}h ago`
        : `${Math.floor(diff / 86400)}d ago`
}
const cssVar = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()
export const accentColor = () => cssVar('--p-primary-color') || '#34d399'
export const negativeColor = () => cssVar('--negative-color')

const SCRAPE_EVERY_HOURS = 6 // backend cron "0 0 */6 * * *", in UTC
export const nextScrape = (now: Date = new Date()): Date => {
  const next = new Date(now)
  next.setUTCHours(Math.floor(now.getUTCHours() / SCRAPE_EVERY_HOURS + 1) * SCRAPE_EVERY_HOURS, 0, 0, 0)
  return next
}
export const timeUntil = (date: Date, now: Date = new Date()) => {
  const minutes = Math.max(0, Math.round((date.getTime() - now.getTime()) / 60000))
  const h = Math.floor(minutes / 60)
  return h > 0 ? `in ${h}h ${minutes % 60}m` : `in ${minutes}m`
}

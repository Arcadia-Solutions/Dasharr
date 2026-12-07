// Run: node src/services/__tests__/metrics.check.ts (from frontend/)
import assert from 'node:assert/strict'
import { gains, periodChange, lastValue, formatMetric, metricInfo, hasChange } from '../metrics.ts'
import { nextScrape, timeUntil } from '../helpers.ts'
import { bucketStart, parsePeriod } from '../period.ts'

assert.deepEqual(gains([10, 12, null, 15, 15]), [null, 2, null, 3, 0])
assert.deepEqual(gains([5]), [null])
assert.deepEqual(gains([]), [])
assert.equal(periodChange([null, 4, 9, null]), 5)
assert.equal(periodChange([7]), 0)
assert.equal(lastValue([]), null)
assert.equal(lastValue([1, null]), 1)
assert.equal(formatMetric('uploaded', 1536, true), '+1.50 KiB')
assert.equal(formatMetric('ratio', 1.234), '1.23')
assert.equal(formatMetric('seeding', -3, true), '−3')
assert.equal(formatMetric('seeding', null), 'N/A')
assert.equal(metricInfo('rank_overall').group, 'Community')

const now = new Date('2026-12-07T12:00:00Z')
assert.equal(parsePeriod({}, now).period, 30)
assert.equal(parsePeriod({}, now).interval, 'day')
assert.equal(parsePeriod({ period: 'abc', interval: 'hour' }, now).period, 30)
assert.equal(parsePeriod({ period: 'abc', interval: 'hour' }, now).interval, 'day')
assert.equal(parsePeriod({ period: '-1', from: '2026-12-05', to: '2026-12-01' }, now).period, 30)
assert.equal(parsePeriod({ period: '-1', from: '2026-12-01', to: '2026-12-05' }, now).from.getDate(), 1)
assert.equal(parsePeriod({ period: '0' }, now).from.getTime(), 0)
assert.equal(parsePeriod({ period: '7' }, now).to.getHours(), 23)

assert.equal(hasChange([5]), false)
assert.equal(hasChange([5, null, 5]), false)
assert.equal(hasChange([5, 4]), true)

// columns are placed at the start of their UTC bucket, not at the last scrape inside it
assert.equal(bucketStart('2026-12-07T23:55:00Z', 'day'), Date.UTC(2026, 11, 7))
assert.equal(bucketStart('2026-12-10T08:00:00Z', 'week'), Date.UTC(2026, 11, 7)) // Monday
assert.equal(bucketStart('2026-12-13T23:00:00Z', 'week'), Date.UTC(2026, 11, 7)) // Sunday
assert.equal(bucketStart('2026-12-10T08:00:00Z', 'month'), Date.UTC(2026, 11, 1))
// the offset in the string doesn't matter: 02:00 at UTC+8 is still the previous UTC day
assert.equal(bucketStart('2026-12-08T02:00:00+08:00', 'day'), Date.UTC(2026, 11, 7))
// a day's last scrape and the next day's first ones never share a column, whatever the browser's timezone
assert.equal(bucketStart('2026-12-08T06:00:00Z', 'day') - bucketStart('2026-12-07T18:00:00Z', 'day'), 86_400_000)
assert.equal(bucketStart('2026-12-08T00:00:00Z', 'day') - bucketStart('2026-12-07T18:00:00Z', 'day'), 86_400_000)

// backend scrapes on cron "0 0 */6 * * *" (UTC)
assert.equal(nextScrape(new Date('2026-12-07T13:20:00Z')).toISOString(), '2026-12-07T18:00:00.000Z')
assert.equal(nextScrape(new Date('2026-12-07T18:00:00Z')).toISOString(), '2026-12-08T00:00:00.000Z')
assert.equal(nextScrape(new Date('2026-12-07T23:59:00Z')).toISOString(), '2026-12-08T00:00:00.000Z')
assert.equal(timeUntil(new Date('2026-12-07T18:00:00Z'), new Date('2026-12-07T13:20:00Z')), 'in 4h 40m')
assert.equal(timeUntil(new Date('2026-12-07T18:00:00Z'), new Date('2026-12-07T17:15:00Z')), 'in 45m')

// no stored value at all is unknown, not zero
assert.equal(periodChange([]), null)
assert.equal(periodChange([null, null]), null)

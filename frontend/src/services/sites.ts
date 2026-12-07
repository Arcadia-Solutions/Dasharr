import { getIndexersEnriched } from '@/services/api-schema'

// getIndexersEnriched(true) neither filters on `enabled` nor returns the latest scrape date
export const fetchSites = () => getIndexersEnriched(false).then((list) => list.filter((i) => i.enabled && i.last_scraped_at))

// stored in the repo so the dashboard doesn't contact every tracker on each load
// sites without a reachable favicon (FearNoPeer, Racing4Everyone, Yoinked) get the letter fallback
const FAVICONS = import.meta.glob<string>('../assets/favicons/*.ico', { eager: true, query: '?url', import: 'default' })

export const faviconUrl = (siteName: string): string | undefined => FAVICONS[`../assets/favicons/${siteName}.ico`]

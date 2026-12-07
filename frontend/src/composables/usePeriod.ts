import { computed } from 'vue'
import { useRoute, useRouter, type LocationQueryValue } from 'vue-router'
import { formatQueryDate, parsePeriod, type Interval, type PeriodQuery } from '@/services/period'

export type ChartMode = 'gains' | 'values'

const str = (v: LocationQueryValue | LocationQueryValue[] | undefined) => (typeof v === 'string' ? v : undefined)

const stored = (): PeriodQuery => {
  try {
    return { ...JSON.parse(localStorage.getItem('dashPeriod') ?? '{}'), interval: localStorage.getItem('dashInterval') ?? undefined }
  } catch {
    return {}
  }
}

export function usePeriod() {
  const route = useRoute()
  const router = useRouter()

  const query = computed<PeriodQuery>(() => {
    const fromUrl: PeriodQuery = { period: str(route.query.period), from: str(route.query.from), to: str(route.query.to), interval: str(route.query.interval) }
    const fallback = stored()
    return {
      ...(fromUrl.period ? { period: fromUrl.period, from: fromUrl.from, to: fromUrl.to } : fallback),
      interval: fromUrl.interval ?? fallback.interval,
    }
  })
  const state = computed(() => parsePeriod(query.value, new Date()))

  const setPeriod = (period: number, from?: Date, to?: Date) => {
    const custom = period === -1 && from && to ? { from: formatQueryDate(from), to: formatQueryDate(to) } : {}
    const next = { period: String(period), ...custom }
    localStorage.setItem('dashPeriod', JSON.stringify(next))
    router.replace({ query: { ...route.query, from: undefined, to: undefined, ...next } })
  }
  const chartMode = computed<ChartMode>(() => {
    const mode = str(route.query.mode) ?? localStorage.getItem('dashChartMode')
    return mode === 'values' ? 'values' : 'gains'
  })
  const setChartMode = (mode: ChartMode) => {
    localStorage.setItem('dashChartMode', mode)
    router.replace({ query: { ...route.query, mode } })
  }
  const setInterval = (interval: Interval) => {
    localStorage.setItem('dashInterval', interval)
    router.replace({ query: { ...route.query, interval } })
  }

  return {
    period: computed(() => state.value.period),
    interval: computed(() => state.value.interval),
    range: computed(() => ({ from: state.value.from, to: state.value.to })),
    setPeriod,
    setInterval,
    chartMode,
    setChartMode,
  }
}

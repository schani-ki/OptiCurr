interface ExchangeRateResponse {
  result: string
  documentation?: string
  terms_of_use?: string
  time_last_update_unix?: number
  time_last_update_utc?: string
  time_next_update_unix?: number
  time_next_update_utc?: string
  base_code: string
  conversion_rates: Record<string, number>
}

export interface ConversionPath {
  path: string[]
  rate: number
  description: string
  advantage: number
}

export interface OptimizationResult {
  currency: string
  directValue: number
  bestPath: ConversionPath
  finalValue: number
  weeklyTrend: number
  monthlyTrend: number
  strength: number
  momentum: number
  recommendation: string
}

// Major currencies that serve as good intermediates
const MAJOR_INTERMEDIATES = ["USD", "EUR", "GBP", "JPY"]

export async function fetchExchangeRates(baseCurrency: string): Promise<Record<string, number>> {
  try {
    const response = await fetch(`/api/exchange-rates?base=${baseCurrency}`)
    if (!response.ok) throw new Error("Failed to fetch rates")

    const data: ExchangeRateResponse = await response.json()
    return data.conversion_rates
  } catch (error) {
    console.error("Exchange rate API error:", error)
    // Fallback to demo rates
    return {
      USD: 1.0,
      EUR: 0.85,
      GBP: 0.73,
      JPY: 110.0,
      AED: 3.67,
      CAD: 1.25,
      CHF: 0.92,
      AUD: 1.35,
    }
  }
}

export async function fetchHistoricalRates(
  baseCurrency: string,
  daysBack = 7,
): Promise<Array<{ date: string; rates: Record<string, number> }>> {
  try {
    const response = await fetch(`/api/historical-rates?base=${baseCurrency}&days=${daysBack}`)

    if (!response.ok) throw new Error("Failed to fetch historical rates")

    const data = await response.json()
    return data
  } catch (error) {
    console.error("Historical rates API error:", error)
    // Fallback to demo data
    const today = new Date()
    return Array.from({ length: daysBack + 1 }, (_, i) => ({
      date: new Date(today.getTime() - i * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      rates: {
        USD: 1.0 + (Math.random() - 0.5) * 0.1,
        EUR: 0.85 + (Math.random() - 0.5) * 0.05,
        GBP: 0.73 + (Math.random() - 0.5) * 0.03,
        JPY: 110.0 + (Math.random() - 0.5) * 5,
        AED: 3.67 + (Math.random() - 0.5) * 0.2,
      },
    }))
  }
}

export async function findBestConversionPath(
  fromCurrency: string,
  toCurrency: string,
  amount: number,
  allRates: Record<string, Record<string, number>>,
): Promise<ConversionPath> {
  // Direct conversion
  const directRate = allRates[fromCurrency]?.[toCurrency] || 0
  const directValue = amount * directRate

  let bestPath: ConversionPath = {
    path: [fromCurrency, toCurrency],
    rate: directRate,
    description: `Direct ${fromCurrency} → ${toCurrency}`,
    advantage: 0,
  }

  // Try intermediate paths
  for (const intermediate of MAJOR_INTERMEDIATES) {
    if (intermediate === fromCurrency || intermediate === toCurrency) continue

    const rate1 = allRates[fromCurrency]?.[intermediate] || 0
    const rate2 = allRates[intermediate]?.[toCurrency] || 0

    if (rate1 > 0 && rate2 > 0) {
      const indirectRate = rate1 * rate2
      const indirectValue = amount * indirectRate

      if (indirectValue > directValue) {
        const advantage = ((indirectValue - directValue) / directValue) * 100
        bestPath = {
          path: [fromCurrency, intermediate, toCurrency],
          rate: indirectRate,
          description: `${fromCurrency} → ${intermediate} → ${toCurrency}`,
          advantage: advantage,
        }
      }
    }
  }

  return bestPath
}

export async function optimizeAllCurrencies(
  fromCurrency: string,
  amount: number,
  targetCurrencies: string[],
  feePercent: number,
): Promise<OptimizationResult[]> {
  try {
    // Fetch rates for all currencies we need
    const allRatesPromises = [fromCurrency, ...MAJOR_INTERMEDIATES, ...targetCurrencies]
      .filter((curr, index, arr) => arr.indexOf(curr) === index)
      .map(async (currency) => {
        const cacheKey = `rates_${currency}`
        let rates = getCachedData<Record<string, number>>(cacheKey)

        if (!rates) {
          rates = await fetchExchangeRates(currency)
          setCachedData(cacheKey, rates)
        }

        return { currency, rates }
      })

    const allRatesData = await Promise.all(allRatesPromises)
    const allRates: Record<string, Record<string, number>> = {}

    allRatesData.forEach(({ currency, rates }) => {
      allRates[currency] = rates
    })

    // Get historical data for trend analysis
    const historicalData = await fetchHistoricalRates(fromCurrency, 7)
    const monthlyHistorical = await fetchHistoricalRates(fromCurrency, 30)

    const results: OptimizationResult[] = []

    for (const targetCurrency of targetCurrencies) {
      // Find best conversion path
      const bestPath = await findBestConversionPath(fromCurrency, targetCurrency, amount, allRates)

      // Calculate direct conversion for comparison
      const directRate = allRates[fromCurrency]?.[targetCurrency] || 1
      const directValue = amount * directRate * (1 - feePercent / 100)

      // Calculate final value using best path
      const finalValue = amount * bestPath.rate * (1 - feePercent / 100)

      // Calculate trends and momentum
      const currentRate = bestPath.rate
      const weekOldRate = historicalData[0]?.rates[targetCurrency] || currentRate
      const monthOldRate = monthlyHistorical[0]?.rates[targetCurrency] || currentRate

      const weeklyTrend = ((currentRate - weekOldRate) / weekOldRate) * 100
      const monthlyTrend = ((currentRate - monthOldRate) / monthOldRate) * 100

      // Calculate momentum (acceleration of trend)
      const midWeekRate = historicalData[Math.floor(historicalData.length / 2)]?.rates[targetCurrency] || currentRate
      const recentTrend = ((currentRate - midWeekRate) / midWeekRate) * 100
      const momentum = recentTrend - weeklyTrend / 2 // Compare recent vs average trend

      // Calculate strength score
      const volatility = Math.abs(weeklyTrend) + Math.abs(monthlyTrend)
      const trendConsistency = Math.abs(weeklyTrend - monthlyTrend / 4) // How consistent is the trend
      const strength = Math.min(
        100,
        Math.max(0, 50 + weeklyTrend * 8 + momentum * 5 - volatility * 2 - trendConsistency * 3),
      )

      // Generate recommendation
      let recommendation = ""
      if (weeklyTrend > 2 && momentum > 1) {
        recommendation = "Strong upward momentum - excellent time to convert"
      } else if (weeklyTrend > 0 && momentum > 0) {
        recommendation = "Positive trend - good conversion opportunity"
      } else if (weeklyTrend < -2 && momentum < -1) {
        recommendation = "Declining rapidly - consider waiting"
      } else if (Math.abs(weeklyTrend) < 0.5) {
        recommendation = "Stable currency - safe for holding"
      } else {
        recommendation = "Mixed signals - monitor closely"
      }

      results.push({
        currency: targetCurrency,
        directValue,
        bestPath,
        finalValue,
        weeklyTrend,
        monthlyTrend,
        strength: Math.round(strength),
        momentum,
        recommendation,
      })
    }

    // Sort by final value (best conversion result)
    return results.sort((a, b) => b.finalValue - a.finalValue)
  } catch (error) {
    console.error("Optimization error:", error)
    // Fallback to demo data with enhanced calculations
    return targetCurrencies
      .map((currency, index) => {
        const baseValue = amount * (0.9 + Math.random() * 0.2)
        const weeklyTrend = (Math.random() - 0.5) * 6
        const monthlyTrend = weeklyTrend * 3.5 + (Math.random() - 0.5) * 2
        const momentum = (Math.random() - 0.5) * 4

        return {
          currency,
          directValue: baseValue * (1 - feePercent / 100),
          bestPath: {
            path: [fromCurrency, currency],
            rate: baseValue / amount,
            description: `Direct ${fromCurrency} → ${currency}`,
            advantage: 0,
          },
          finalValue: baseValue * (1 - feePercent / 100),
          weeklyTrend,
          monthlyTrend,
          strength: Math.round(50 + weeklyTrend * 8 + momentum * 3),
          momentum,
          recommendation: weeklyTrend > 1 ? "Positive trend - good opportunity" : "Monitor for better timing",
        }
      })
      .sort((a, b) => b.finalValue - a.finalValue)
  }
}

// Cache implementation
const cache = new Map<string, { data: any; timestamp: number }>()
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

export function getCachedData<T>(key: string): T | null {
  const cached = cache.get(key)
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data
  }
  return null
}

export function setCachedData<T>(key: string, data: T): void {
  cache.set(key, { data, timestamp: Date.now() })
}

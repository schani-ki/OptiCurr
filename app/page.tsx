"use client"
import { useState, useEffect } from "react"
import { Globe, Moon, Sun, LogIn, TrendingUp, Download, HelpCircle, Mail, AlertCircle, Loader2 } from "lucide-react"
import { useTheme } from "next-themes"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CurrencySelect } from "@/components/currency-select"
import { MultiCurrencySelect } from "@/components/multi-currency-select"
import { StrengthMeter } from "@/components/strength-meter"
import { QUICK_PAIRS } from "@/lib/currencies"
import { CurrencyConverter } from "@/components/currency-converter"
import { RateAlerts } from "@/components/rate-alerts"
import { fetchHistoricalRates, optimizeAllCurrencies, type OptimizationResult } from "@/lib/api"

interface TrendData {
  day: string
  [key: string]: string | number
}

// Demo data for fallback
const DEMO_RESULTS: OptimizationResult[] = [
  {
    currency: "USD",
    directValue: 950.25,
    bestPath: { path: ["ILS", "USD"], rate: 0.95, description: "Direct ILS → USD", advantage: 0 },
    finalValue: 950.25,
    weeklyTrend: 2.3,
    monthlyTrend: 5.1,
    strength: 85,
    momentum: 2,
    recommendation: "Demo data - enable API for real analysis",
  },
  {
    currency: "EUR",
    directValue: 945.8,
    bestPath: { path: ["ILS", "EUR"], rate: 0.94, description: "Direct ILS → EUR", advantage: 0 },
    finalValue: 945.8,
    weeklyTrend: 1.8,
    monthlyTrend: 3.7,
    strength: 78,
    momentum: 1,
    recommendation: "Demo data - enable API for real analysis",
  },
  {
    currency: "GBP",
    directValue: 940.15,
    bestPath: { path: ["ILS", "GBP"], rate: 0.93, description: "Direct ILS → GBP", advantage: 0 },
    finalValue: 940.15,
    weeklyTrend: 1.2,
    monthlyTrend: 2.9,
    strength: 72,
    momentum: 0,
    recommendation: "Demo data - enable API for real analysis",
  },
  {
    currency: "JPY",
    directValue: 935.6,
    bestPath: { path: ["ILS", "JPY"], rate: 0.92, description: "Direct ILS → JPY", advantage: 0 },
    finalValue: 935.6,
    weeklyTrend: 0.8,
    monthlyTrend: 1.5,
    strength: 65,
    momentum: -1,
    recommendation: "Demo data - enable API for real analysis",
  },
  {
    currency: "AED",
    directValue: 930.45,
    bestPath: { path: ["ILS", "AED"], rate: 0.91, description: "Direct ILS → AED", advantage: 0 },
    finalValue: 930.45,
    weeklyTrend: 0.5,
    monthlyTrend: 1.2,
    strength: 58,
    momentum: -2,
    recommendation: "Demo data - enable API for real analysis",
  },
]

const DEMO_TREND_DATA: TrendData[] = [
  { day: "Day 1", USD: 0, EUR: 0, GBP: 0, JPY: 0, AED: 0 },
  { day: "Day 2", USD: 0.5, EUR: 0.3, GBP: 0.2, JPY: 0.1, AED: 0.1 },
  { day: "Day 3", USD: 1.2, EUR: 0.8, GBP: 0.5, JPY: 0.3, AED: 0.2 },
  { day: "Day 4", USD: 1.8, EUR: 1.2, GBP: 0.8, JPY: 0.5, AED: 0.3 },
  { day: "Day 5", USD: 2.1, EUR: 1.5, GBP: 1.0, JPY: 0.6, AED: 0.4 },
  { day: "Day 6", USD: 2.0, EUR: 1.6, GBP: 1.1, JPY: 0.7, AED: 0.4 },
  { day: "Day 7", USD: 2.3, EUR: 1.8, GBP: 1.2, JPY: 0.8, AED: 0.5 },
]

export default function OptiCurrPage() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  // Form state
  const [fromCurrency, setFromCurrency] = useState("ILS")
  const [amount, setAmount] = useState(1000)
  const [targetCurrencies, setTargetCurrencies] = useState<string[]>([])
  const [feePercent, setFeePercent] = useState([0])

  // Results state
  const [isLoading, setIsLoading] = useState(false)
  const [results, setResults] = useState<OptimizationResult[]>([])
  const [trendData, setTrendData] = useState<TrendData[]>([])
  const [bestCurrency, setBestCurrency] = useState<OptimizationResult | null>(null)
  const [hasResults, setHasResults] = useState(false)

  // Modal states
  const [loginOpen, setLoginOpen] = useState(false)
  const [faqOpen, setFaqOpen] = useState(false)
  const [contactOpen, setContactOpen] = useState(false)
  const [whyModalOpen, setWhyModalOpen] = useState(false)
  const [selectedResult, setSelectedResult] = useState<OptimizationResult | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleOptimize = async () => {
    if (targetCurrencies.length === 0) {
      alert("Please select at least one target currency")
      return
    }

    setIsLoading(true)
    setHasResults(false)

    try {
      console.log("[v0] Starting optimization for", fromCurrency, "to", targetCurrencies)

      // Use new optimization function
      const optimizationResults = await optimizeAllCurrencies(fromCurrency, amount, targetCurrencies, feePercent[0])

      console.log("[v0] Optimization results:", optimizationResults)

      // Generate trend chart data
      const historicalData = await fetchHistoricalRates(fromCurrency, 7)
      const trendChartData = historicalData.map((day, index) => {
        const data: any = { day: `Day ${index + 1}` }
        targetCurrencies.forEach((currency) => {
          const rate = day.rates[currency] || 1
          const baseRate = historicalData[0]?.rates[currency] || 1
          data[currency] = ((rate - baseRate) / baseRate) * 100
        })
        return data
      })

      setResults(optimizationResults)
      setBestCurrency(optimizationResults[0])
      setTrendData(trendChartData)
      setHasResults(true)

      console.log("[v0] Best currency recommendation:", optimizationResults[0])
    } catch (error) {
      console.error("[v0] Optimization failed:", error)
      // Keep existing fallback logic
      const processedResults = DEMO_RESULTS.slice(0, targetCurrencies.length)
        .map((result, index) => ({
          currency: targetCurrencies[index] || result.currency,
          directValue: amount * (0.95 + Math.random() * 0.1) * (1 - feePercent[0] / 100),
          bestPath: {
            path: [fromCurrency, targetCurrencies[index] || result.currency],
            rate: 0.95 + Math.random() * 0.1,
            description: `Direct ${fromCurrency} → ${targetCurrencies[index] || result.currency}`,
            advantage: 0,
          },
          finalValue: amount * (0.95 + Math.random() * 0.1) * (1 - feePercent[0] / 100),
          weeklyTrend: result.weeklyTrend,
          monthlyTrend: result.monthlyTrend,
          strength: result.strength,
          momentum: (Math.random() - 0.5) * 4,
          recommendation: "Demo data - enable API for real analysis",
        }))
        .sort((a, b) => b.finalValue - a.finalValue)

      setResults(processedResults as OptimizationResult[])
      setBestCurrency(processedResults[0] as OptimizationResult)
      setTrendData(DEMO_TREND_DATA)
      setHasResults(true)
    } finally {
      setIsLoading(false)
    }
  }

  const handleQuickPair = (from: string, to: string) => {
    setFromCurrency(from)
    setTargetCurrencies([to])
  }

  const exportToCSV = () => {
    const headers = [
      "Currency",
      "Direct Value",
      "Best Path",
      "Final Value",
      "7-Day Trend %",
      "30-Day Trend %",
      "Strength",
      "Momentum",
      "Recommendation",
    ]
    const csvContent = [
      headers.join(","),
      ...results.map((result) =>
        [
          result.currency,
          result.directValue.toFixed(2),
          result.bestPath.path.join(" → "),
          result.finalValue.toFixed(2),
          result.weeklyTrend.toFixed(1),
          result.monthlyTrend.toFixed(1),
          result.strength,
          result.momentum.toFixed(1),
          result.recommendation,
        ].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "currency-optimization-results.csv"
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const showWhyModal = (result: OptimizationResult) => {
    setSelectedResult(result)
    setWhyModalOpen(true)
  }

  if (!mounted) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Globe className="h-6 w-6 text-primary" />
            <div>
              <h1 className="text-xl font-bold text-primary">OptiCurr</h1>
              <p className="text-xs text-muted-foreground hidden sm:block">Maximize Your Money Across Borders</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>

            <Dialog open={loginOpen} onOpenChange={setLoginOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <LogIn className="h-4 w-4 mr-2" />
                  Login
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Login to OptiCurr</DialogTitle>
                  <DialogDescription>Access your watchlist and personalized features</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" placeholder="Enter your email" />
                  </div>
                  <div>
                    <Label htmlFor="password">Password</Label>
                    <Input id="password" type="password" placeholder="Enter your password" />
                  </div>
                  <Button className="w-full">Sign In</Button>
                  <p className="text-xs text-muted-foreground text-center">Supabase authentication placeholder</p>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      <main className="container px-4 py-8 space-y-8">
        {/* Hero Section */}
        <section className="animate-fade-in">
          <Card className="max-w-2xl mx-auto">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl text-balance">Currency Optimization</CardTitle>
              <CardDescription>
                Find the best currency conversions with real-time rates and fee calculations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label htmlFor="from-currency">From Currency</Label>
                  <CurrencySelect
                    value={fromCurrency}
                    onValueChange={setFromCurrency}
                    placeholder="Select source currency"
                  />
                </div>
                <div>
                  <Label htmlFor="amount">Amount</Label>
                  <Input
                    id="amount"
                    type="number"
                    min="1"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    placeholder="Enter amount"
                  />
                </div>
              </div>

              <div>
                <Label>Target Currencies</Label>
                <MultiCurrencySelect value={targetCurrencies} onValueChange={setTargetCurrencies} />
              </div>

              <div>
                <Label>Fee Percentage: {feePercent[0]}%</Label>
                <Slider value={feePercent} onValueChange={setFeePercent} max={5} step={0.1} className="mt-2" />
              </div>

              <div className="space-y-3">
                <Button
                  onClick={handleOptimize}
                  className="w-full"
                  size="lg"
                  disabled={isLoading || targetCurrencies.length === 0}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Optimizing...
                    </>
                  ) : (
                    "Optimize Now"
                  )}
                </Button>

                <div className="flex flex-wrap gap-2 justify-center">
                  {QUICK_PAIRS.map((pair) => (
                    <Button
                      key={`${pair.from}-${pair.to}`}
                      variant="outline"
                      size="sm"
                      onClick={() => handleQuickPair(pair.from, pair.to)}
                    >
                      {pair.label}
                    </Button>
                  ))}
                </div>
              </div>

              <p className="text-xs text-muted-foreground text-center">
                <AlertCircle className="inline h-3 w-3 mr-1" />
                Not financial advice—markets volatile. Data from ExchangeRate-API.
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Currency Converter Section */}
        <section className="animate-fade-in">
          <CurrencyConverter />
        </section>

        {/* Results Section */}
        {hasResults && (
          <section className="animate-fade-in space-y-6">
            {bestCurrency && (
              <Card className="border-accent">
                <CardHeader>
                  <CardTitle className="text-accent flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Optimal Currency Strategy
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-2xl font-bold">
                    {bestCurrency.currency} ({bestCurrency.finalValue.toFixed(2)})
                  </div>
                  <div className="space-y-2">
                    <div className="text-accent font-medium">
                      {bestCurrency.weeklyTrend > 0 ? "↗" : "↘"} {Math.abs(bestCurrency.weeklyTrend).toFixed(1)}% last
                      week
                      {bestCurrency.momentum > 1 && " (accelerating)"}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Path: {bestCurrency.bestPath.description}
                      {bestCurrency.bestPath.advantage > 0 && (
                        <span className="text-accent ml-2">
                          (+{bestCurrency.bestPath.advantage.toFixed(2)}% vs direct)
                        </span>
                      )}
                    </div>
                    <div className="text-sm font-medium text-primary">{bestCurrency.recommendation}</div>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Advanced Optimization Results</CardTitle>
                  <CardDescription>Multi-path analysis with trend momentum</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={exportToCSV}>
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="min-w-[80px]">Currency</TableHead>
                        <TableHead className="text-right min-w-[120px]">Best Value</TableHead>
                        <TableHead className="min-w-[150px]">Conversion Path</TableHead>
                        <TableHead className="text-right min-w-[100px]">7-Day Trend</TableHead>
                        <TableHead className="text-right min-w-[80px]">Momentum</TableHead>
                        <TableHead className="min-w-[100px]">Strength</TableHead>
                        <TableHead className="min-w-[200px]">Recommendation</TableHead>
                        <TableHead className="min-w-[60px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {results.map((result, index) => (
                        <TableRow key={result.currency} className={index === 0 ? "bg-accent/10" : ""}>
                          <TableCell className="font-medium">{result.currency}</TableCell>
                          <TableCell className="text-right font-mono">
                            {result.finalValue.toFixed(2)}
                            {result.bestPath.advantage > 0 && (
                              <div className="text-xs text-accent">+{result.bestPath.advantage.toFixed(1)}%</div>
                            )}
                          </TableCell>
                          <TableCell className="text-xs">{result.bestPath.path.join(" → ")}</TableCell>
                          <TableCell className="text-right">
                            <Badge variant={result.weeklyTrend > 0 ? "default" : "destructive"}>
                              {result.weeklyTrend > 0 ? "+" : ""}
                              {result.weeklyTrend.toFixed(1)}%
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge variant={result.momentum > 0 ? "default" : "secondary"}>
                              {result.momentum > 0 ? "↗" : result.momentum < -0.5 ? "↘" : "→"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <StrengthMeter value={result.strength} />
                          </TableCell>
                          <TableCell className="text-xs">{result.recommendation}</TableCell>
                          <TableCell>
                            <Button variant="ghost" size="sm" onClick={() => showWhyModal(result)}>
                              Why?
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </section>
        )}

        {/* Trends Section */}
        {hasResults && (
          <section className="animate-fade-in">
            <Card>
              <CardHeader>
                <CardTitle>7-Day Currency Trends</CardTitle>
                <CardDescription>Percentage changes for top currencies</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <Tooltip />
                      {results.slice(0, 5).map((result, index) => (
                        <Line
                          key={result.currency}
                          type="monotone"
                          dataKey={result.currency}
                          stroke={`hsl(${220 + index * 30}, 70%, 50%)`}
                          strokeWidth={2}
                        />
                      ))}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </section>
        )}

        {/* Watchlist Section */}
        <section className="animate-fade-in">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Watchlist</CardTitle>
                <CardDescription>Save currency pairs and track performance (Login required)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <LogIn className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Login to access your personalized watchlist</p>
                  <Button variant="outline" className="mt-4 bg-transparent" onClick={() => setLoginOpen(true)}>
                    Login to Continue
                  </Button>
                </div>
              </CardContent>
            </Card>

            <RateAlerts />
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t bg-muted/50 py-8">
        <div className="container px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">Powered by ExchangeRate-API</p>
            <div className="flex gap-4">
              <Dialog open={faqOpen} onOpenChange={setFaqOpen}>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <HelpCircle className="h-4 w-4 mr-2" />
                    FAQ
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Frequently Asked Questions</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium">Why use currency paths?</h4>
                      <p className="text-sm text-muted-foreground">
                        Intermediates reduce spreads and can offer better rates than direct conversions.
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium">How accurate are the rates?</h4>
                      <p className="text-sm text-muted-foreground">
                        Rates are updated in real-time from ExchangeRate-API, but actual rates may vary by provider.
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium">What fees are included?</h4>
                      <p className="text-sm text-muted-foreground">
                        The fee slider represents typical conversion fees. Actual fees depend on your provider.
                      </p>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog open={contactOpen} onOpenChange={setContactOpen}>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <Mail className="h-4 w-4 mr-2" />
                    Contact
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Contact Us</DialogTitle>
                    <DialogDescription>Get in touch with our team</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="contact-email">Email</Label>
                      <Input id="contact-email" type="email" placeholder="your@email.com" />
                    </div>
                    <div>
                      <Label htmlFor="message">Message</Label>
                      <Input id="message" placeholder="How can we help?" />
                    </div>
                    <Button className="w-full">Send Message</Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </footer>

      {/* Why Modal */}
      <Dialog open={whyModalOpen} onOpenChange={setWhyModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Advanced Analysis: {selectedResult?.currency}</DialogTitle>
            <DialogDescription>Multi-path optimization and trend analysis</DialogDescription>
          </DialogHeader>
          {selectedResult && (
            <div className="space-y-6">
              <div className="bg-muted p-4 rounded-lg space-y-3">
                <div className="font-semibold">Conversion Path Analysis</div>
                <div className="font-mono text-sm space-y-1">
                  <div>
                    Original Amount: {amount} {fromCurrency}
                  </div>
                  <div>Best Path: {selectedResult.bestPath.path.join(" → ")}</div>
                  <div>Effective Rate: {selectedResult.bestPath.rate.toFixed(6)}</div>
                  <div>Fee: {feePercent[0]}%</div>
                  {selectedResult.bestPath.advantage > 0 && (
                    <div className="text-accent">
                      Path Advantage: +{selectedResult.bestPath.advantage.toFixed(2)}% vs direct conversion
                    </div>
                  )}
                  <div className="border-t pt-2 mt-2">
                    <strong>
                      Final Value: {selectedResult.finalValue.toFixed(2)} {selectedResult.currency}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="bg-muted p-4 rounded-lg">
                  <div className="font-semibold mb-2">Trend Analysis</div>
                  <div className="text-sm space-y-1">
                    <div>7-day trend: {selectedResult.weeklyTrend.toFixed(1)}%</div>
                    <div>30-day trend: {selectedResult.monthlyTrend.toFixed(1)}%</div>
                    <div>
                      Momentum:{" "}
                      {selectedResult.momentum > 0
                        ? "Accelerating"
                        : selectedResult.momentum < -0.5
                          ? "Decelerating"
                          : "Stable"}
                    </div>
                    <div>Strength Score: {selectedResult.strength}/100</div>
                  </div>
                </div>

                <div className="bg-muted p-4 rounded-lg">
                  <div className="font-semibold mb-2">Recommendation</div>
                  <div className="text-sm">{selectedResult.recommendation}</div>
                </div>
              </div>

              <p className="text-xs text-muted-foreground">
                This analysis considers real-time exchange rates, optimal conversion paths through major currency
                intermediates, historical trends, and momentum indicators. Results may vary based on your specific
                currency provider and market conditions.
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

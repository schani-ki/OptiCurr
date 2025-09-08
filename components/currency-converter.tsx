"use client"
import { useState, useEffect } from "react"
import { Calculator, ArrowRightLeft } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { CurrencySelect } from "@/components/currency-select"
import { fetchExchangeRates, getCachedData, setCachedData } from "@/lib/api"

export function CurrencyConverter() {
  const [fromCurrency, setFromCurrency] = useState("USD")
  const [toCurrency, setToCurrency] = useState("EUR")
  const [fromAmount, setFromAmount] = useState(100)
  const [toAmount, setToAmount] = useState(0)
  const [rate, setRate] = useState(0)
  const [isLoading, setIsLoading] = useState(false)

  const convertCurrency = async () => {
    setIsLoading(true)
    try {
      const cacheKey = `rates_${fromCurrency}`
      let rates = getCachedData<Record<string, number>>(cacheKey)

      if (!rates) {
        rates = await fetchExchangeRates(fromCurrency)
        setCachedData(cacheKey, rates)
      }

      const exchangeRate = rates[toCurrency] || 1
      setRate(exchangeRate)
      setToAmount(fromAmount * exchangeRate)
    } catch (error) {
      console.error("Conversion error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const swapCurrencies = () => {
    setFromCurrency(toCurrency)
    setToCurrency(fromCurrency)
    setFromAmount(toAmount)
  }

  useEffect(() => {
    convertCurrency()
  }, [fromCurrency, toCurrency, fromAmount])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5" />
          Currency Converter
        </CardTitle>
        <CardDescription>Real-time currency conversion calculator</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>From</Label>
            <CurrencySelect value={fromCurrency} onValueChange={setFromCurrency} />
            <Input
              type="number"
              value={fromAmount}
              onChange={(e) => setFromAmount(Number(e.target.value))}
              placeholder="Amount"
            />
          </div>

          <div className="space-y-2">
            <Label>To</Label>
            <CurrencySelect value={toCurrency} onValueChange={setToCurrency} />
            <Input type="number" value={toAmount.toFixed(2)} readOnly className="bg-muted" />
          </div>
        </div>

        <div className="flex items-center justify-center">
          <Button variant="outline" size="icon" onClick={swapCurrencies}>
            <ArrowRightLeft className="h-4 w-4" />
          </Button>
        </div>

        {rate > 0 && (
          <div className="text-center text-sm text-muted-foreground">
            1 {fromCurrency} = {rate.toFixed(4)} {toCurrency}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

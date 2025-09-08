"use client"

import * as React from "react"
import { X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CurrencySelect } from "@/components/currency-select"
import { MAJOR_CURRENCIES, CURRENCIES } from "@/lib/currencies"

interface MultiCurrencySelectProps {
  value: string[]
  onValueChange: (value: string[]) => void
  className?: string
}

export function MultiCurrencySelect({ value, onValueChange, className }: MultiCurrencySelectProps) {
  const [isSelectingCurrency, setIsSelectingCurrency] = React.useState(false)

  const handleAddCurrency = (currencyCode: string) => {
    if (!value.includes(currencyCode)) {
      onValueChange([...value, currencyCode])
    }
    setIsSelectingCurrency(false)
  }

  const handleRemoveCurrency = (currencyCode: string) => {
    onValueChange(value.filter((code) => code !== currencyCode))
  }

  const handleSelectAllMajor = () => {
    const uniqueCurrencies = Array.from(new Set([...value, ...MAJOR_CURRENCIES]))
    onValueChange(uniqueCurrencies)
  }

  const selectedCurrencies = value.map((code) => CURRENCIES.find((currency) => currency.code === code)).filter(Boolean)

  return (
    <div className={className}>
      <div className="flex flex-wrap gap-2 mb-3">
        {selectedCurrencies.map((currency) => (
          <Badge key={currency!.code} variant="secondary" className="flex items-center gap-1">
            <span className="font-mono text-xs">{currency!.code}</span>
            <Button
              variant="ghost"
              size="sm"
              className="h-auto p-0 hover:bg-transparent"
              onClick={() => handleRemoveCurrency(currency!.code)}
            >
              <X className="h-3 w-3" />
            </Button>
          </Badge>
        ))}
      </div>

      <div className="flex gap-2">
        {!isSelectingCurrency ? (
          <>
            <Button variant="outline" size="sm" onClick={() => setIsSelectingCurrency(true)}>
              Add Currency
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleSelectAllMajor}
              className="text-accent hover:text-accent-foreground bg-transparent"
            >
              All Major
            </Button>
          </>
        ) : (
          <div className="flex gap-2 w-full">
            <CurrencySelect
              placeholder="Select currency to add..."
              onValueChange={handleAddCurrency}
              className="flex-1"
            />
            <Button variant="outline" size="sm" onClick={() => setIsSelectingCurrency(false)}>
              Cancel
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

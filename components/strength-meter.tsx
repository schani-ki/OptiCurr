"use client"

import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

interface StrengthMeterProps {
  value: number
  className?: string
}

export function StrengthMeter({ value, className }: StrengthMeterProps) {
  const getColor = (strength: number) => {
    if (strength >= 80) return "bg-accent"
    if (strength >= 60) return "bg-yellow-500"
    if (strength >= 40) return "bg-orange-500"
    return "bg-red-500"
  }

  const getLabel = (strength: number) => {
    if (strength >= 80) return "Very Strong"
    if (strength >= 60) return "Strong"
    if (strength >= 40) return "Moderate"
    return "Weak"
  }

  return (
    <div className={cn("space-y-1", className)}>
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">Strength</span>
        <span className="font-medium">{getLabel(value)}</span>
      </div>
      <div className="relative">
        <Progress value={value} className="h-2" />
        <div
          className={cn("absolute inset-0 h-2 rounded-full transition-all", getColor(value))}
          style={{ width: `${value}%` }}
        />
      </div>
      <div className="text-right text-xs text-muted-foreground">{value}/100</div>
    </div>
  )
}

"use client"
import { useState } from "react"
import { Bell, Plus, Trash2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { CurrencySelect } from "@/components/currency-select"

interface RateAlert {
  id: string
  fromCurrency: string
  toCurrency: string
  targetRate: number
  condition: "above" | "below"
  isActive: boolean
}

export function RateAlerts() {
  const [alerts, setAlerts] = useState<RateAlert[]>([])
  const [newAlert, setNewAlert] = useState({
    fromCurrency: "USD",
    toCurrency: "EUR",
    targetRate: 0.85,
    condition: "above" as const,
  })

  const addAlert = () => {
    const alert: RateAlert = {
      id: Date.now().toString(),
      ...newAlert,
      isActive: true,
    }
    setAlerts([...alerts, alert])
  }

  const removeAlert = (id: string) => {
    setAlerts(alerts.filter((alert) => alert.id !== id))
  }

  const toggleAlert = (id: string) => {
    setAlerts(alerts.map((alert) => (alert.id === id ? { ...alert, isActive: !alert.isActive } : alert)))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Rate Alerts
        </CardTitle>
        <CardDescription>Get notified when rates hit your target</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-4">
          <div>
            <Label>From</Label>
            <CurrencySelect
              value={newAlert.fromCurrency}
              onValueChange={(value) => setNewAlert({ ...newAlert, fromCurrency: value })}
            />
          </div>
          <div>
            <Label>To</Label>
            <CurrencySelect
              value={newAlert.toCurrency}
              onValueChange={(value) => setNewAlert({ ...newAlert, toCurrency: value })}
            />
          </div>
          <div>
            <Label>Target Rate</Label>
            <Input
              type="number"
              step="0.0001"
              value={newAlert.targetRate}
              onChange={(e) => setNewAlert({ ...newAlert, targetRate: Number(e.target.value) })}
            />
          </div>
          <div className="flex items-end">
            <Button onClick={addAlert} className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Add Alert
            </Button>
          </div>
        </div>

        {alerts.length > 0 && (
          <div className="space-y-2">
            <Label>Active Alerts</Label>
            {alerts.map((alert) => (
              <div key={alert.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-2">
                  <Badge variant={alert.isActive ? "default" : "secondary"}>
                    {alert.fromCurrency}/{alert.toCurrency}
                  </Badge>
                  <span className="text-sm">
                    {alert.condition} {alert.targetRate}
                  </span>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={() => toggleAlert(alert.id)}>
                    {alert.isActive ? "Pause" : "Resume"}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => removeAlert(alert.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

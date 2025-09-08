import { type NextRequest, NextResponse } from "next/server"

const API_BASE = "https://v6.exchangerate-api.com/v6"
const API_KEY = process.env.EXCHANGE_API_KEY // Server-side only env var

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const baseCurrency = searchParams.get("base")
  const daysBack = Number.parseInt(searchParams.get("days") || "7")

  if (!baseCurrency) {
    return NextResponse.json({ error: "Base currency is required" }, { status: 400 })
  }

  const historicalData = []
  const today = new Date()

  if (!API_KEY || API_KEY === "demo") {
    // Return demo historical data
    for (let i = daysBack; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)

      historicalData.push({
        date: date.toISOString().split("T")[0],
        rates: {
          USD: 1.0 + (Math.random() - 0.5) * 0.1,
          EUR: 0.85 + (Math.random() - 0.5) * 0.05,
          GBP: 0.73 + (Math.random() - 0.5) * 0.03,
          JPY: 110.0 + (Math.random() - 0.5) * 5,
          AED: 3.67 + (Math.random() - 0.5) * 0.2,
          CAD: 1.25 + (Math.random() - 0.5) * 0.1,
          CHF: 0.92 + (Math.random() - 0.5) * 0.05,
          AUD: 1.35 + (Math.random() - 0.5) * 0.1,
          ILS: 3.7 + (Math.random() - 0.5) * 0.3,
          CNY: 7.2 + (Math.random() - 0.5) * 0.5,
          INR: 83.0 + (Math.random() - 0.5) * 3,
          KRW: 1320.0 + (Math.random() - 0.5) * 50,
          SGD: 1.35 + (Math.random() - 0.5) * 0.1,
          HKD: 7.8 + (Math.random() - 0.5) * 0.3,
          THB: 36.0 + (Math.random() - 0.5) * 2,
          MXN: 17.5 + (Math.random() - 0.5) * 1,
          BRL: 5.2 + (Math.random() - 0.5) * 0.3,
          ZAR: 18.5 + (Math.random() - 0.5) * 1,
          RUB: 90.0 + (Math.random() - 0.5) * 5,
          TRY: 27.0 + (Math.random() - 0.5) * 2,
        },
      })
    }

    return NextResponse.json(historicalData)
  }

  try {
    for (let i = daysBack; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)

      const year = date.getFullYear()
      const month = date.getMonth() + 1
      const day = date.getDate()

      const response = await fetch(`${API_BASE}/${API_KEY}/history/${baseCurrency}/${year}/${month}/${day}`)

      if (response.ok) {
        const data = await response.json()
        historicalData.push({
          date: date.toISOString().split("T")[0],
          rates: data.conversion_rates,
        })
      }
    }

    return NextResponse.json(historicalData)
  } catch (error) {
    console.error("Historical rates API error:", error)

    // Return demo data as fallback
    for (let i = daysBack; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)

      historicalData.push({
        date: date.toISOString().split("T")[0],
        rates: {
          USD: 1.0 + (Math.random() - 0.5) * 0.1,
          EUR: 0.85 + (Math.random() - 0.5) * 0.05,
          GBP: 0.73 + (Math.random() - 0.5) * 0.03,
          JPY: 110.0 + (Math.random() - 0.5) * 5,
          AED: 3.67 + (Math.random() - 0.5) * 0.2,
        },
      })
    }

    return NextResponse.json(historicalData)
  }
}

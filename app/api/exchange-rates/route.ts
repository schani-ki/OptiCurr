import { type NextRequest, NextResponse } from "next/server"

const API_BASE = "https://v6.exchangerate-api.com/v6"
const API_KEY = process.env.EXCHANGE_API_KEY // Server-side only env var

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const baseCurrency = searchParams.get("base")

  if (!baseCurrency) {
    return NextResponse.json({ error: "Base currency is required" }, { status: 400 })
  }

  if (!API_KEY || API_KEY === "demo") {
    // Return demo data when API key is not configured
    return NextResponse.json({
      result: "success",
      base_code: baseCurrency,
      conversion_rates: {
        USD: 1.0,
        EUR: 0.85,
        GBP: 0.73,
        JPY: 110.0,
        AED: 3.67,
        CAD: 1.25,
        CHF: 0.92,
        AUD: 1.35,
        ILS: 3.7,
        CNY: 7.2,
        INR: 83.0,
        KRW: 1320.0,
        SGD: 1.35,
        HKD: 7.8,
        THB: 36.0,
        MXN: 17.5,
        BRL: 5.2,
        ZAR: 18.5,
        RUB: 90.0,
        TRY: 27.0,
      },
    })
  }

  try {
    const response = await fetch(`${API_BASE}/${API_KEY}/latest/${baseCurrency}`)

    if (!response.ok) {
      throw new Error(`API responded with status: ${response.status}`)
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error("Exchange rate API error:", error)

    // Return demo data as fallback
    return NextResponse.json({
      result: "success",
      base_code: baseCurrency,
      conversion_rates: {
        USD: 1.0,
        EUR: 0.85,
        GBP: 0.73,
        JPY: 110.0,
        AED: 3.67,
        CAD: 1.25,
        CHF: 0.92,
        AUD: 1.35,
        ILS: 3.7,
        CNY: 7.2,
        INR: 83.0,
        KRW: 1320.0,
        SGD: 1.35,
        HKD: 7.8,
        THB: 36.0,
        MXN: 17.5,
        BRL: 5.2,
        ZAR: 18.5,
        RUB: 90.0,
        TRY: 27.0,
      },
    })
  }
}

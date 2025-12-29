import { NextRequest, NextResponse } from "next/server";

const CLEARBIT_API_KEY = process.env.CLEARBIT_API_KEY;

interface ClearbitLogo {
  logo?: string;
  name?: string;
}

// Cache logos in memory to reduce API calls
const logoCache = new Map<string, string | null>();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const company = searchParams.get("company");

    if (!company) {
      return NextResponse.json(
        { error: "Company name is required" },
        { status: 400 }
      );
    }

    // Check cache first
    if (logoCache.has(company)) {
      return NextResponse.json({
        logo: logoCache.get(company),
        cached: true,
      });
    }

    if (!CLEARBIT_API_KEY) {
      console.warn("CLEARBIT_API_KEY not set, returning null logo");
      return NextResponse.json({
        logo: null,
        cached: false,
        message: "Clearbit API key not configured",
      });
    }

    // Fetch from Clearbit
    const response = await fetch(
      `https://company.clearbit.com/v1/domains/find?name=${encodeURIComponent(
        company
      )}`,
      {
        headers: {
          Authorization: `Bearer ${CLEARBIT_API_KEY}`,
        },
      }
    );

    if (!response.ok) {
      // Cache null result for failed lookups
      logoCache.set(company, null);
      return NextResponse.json({
        logo: null,
        cached: false,
      });
    }

    const data = (await response.json()) as ClearbitLogo;

    if (data.logo) {
      // Cache the logo URL
      logoCache.set(company, data.logo);
      return NextResponse.json({
        logo: data.logo,
        cached: false,
      });
    }

    // Cache null result
    logoCache.set(company, null);
    return NextResponse.json({
      logo: null,
      cached: false,
    });
  } catch (error) {
    console.error("Clearbit logo fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch company logo" },
      { status: 500 }
    );
  }
}

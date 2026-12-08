// app/api/auth/supplier-plans/route.ts
import { NextResponse } from "next/server";

const BACKEND_URL =
  `${process.env.BACKEND_URL?.replace(/\/+$/, "") ?? ""}/aservice/api/v1/auth`;

/**
 * Public — list active supplier plans.
 * Used by the onboarding wizard (no auth required).
 */
export async function GET() {
  try {
    ;

    const backendUrl = `${BACKEND_URL}/supplier-subscription-plans/active`;
    ;

    const response = await fetch(backendUrl, {
      headers: {
        Accept: "application/json",
        "ngrok-skip-browser-warning": "true",
      },
    });

    const rawResponse = await response.text();
    ;
    ;

    let data;
    try {
      data = JSON.parse(rawResponse);
    } catch {
      data = { message: rawResponse || "Failed to fetch plans" };
    }

    if (!response.ok) {
      return NextResponse.json(
        { message: data.message || "Failed to fetch plans" },
        { status: response.status }
      );
    }

    // Backend returns array directly — pass through
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("Supplier API request issue");
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
// app/api/auth/onboarding/route.ts
import { NextResponse } from "next/server";

const SUPPLIER_SERVICE_URL =
  process.env.SUPPLIER_SERVICE_URL ||
  `${process.env.BACKEND_URL?.replace(/\/+$/, "") ?? ""}/supservice/api/v1/auth`;


/**
 * Save supplier business onboarding.
 * POST /api/auth/onboarding
 */
export async function POST(request: Request) {
  try {
    ;

    const authHeader = request.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { message: "Authentication required" },
        { status: 401 }
      );
    }

    const body = await request.json();
    ;

    // âœ… Forward to supplier-service
    const backendUrl = `${SUPPLIER_SERVICE_URL}/suppliers/onboarding`;
    ;

    const response = await fetch(backendUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: authHeader,
        "ngrok-skip-browser-warning": "true",
      },
      body: JSON.stringify(body),
    });

    const rawResponse = await response.text();
    ;
    ;

    let data;
    try {
      data = JSON.parse(rawResponse);
    } catch {
      data = { message: rawResponse || "Failed to save onboarding" };
    }

    if (!response.ok) {
      return NextResponse.json(
        { message: data.message || "Failed to save onboarding" },
        { status: response.status }
      );
    }

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("Supplier API request issue");
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

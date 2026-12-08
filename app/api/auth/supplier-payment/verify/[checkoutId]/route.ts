// app/api/auth/supplier-payment/verify/[checkoutId]/route.ts
import { NextResponse } from "next/server";

const PAYMENT_SERVICE_URL =
  process.env.PAYMENT_SERVICE_URL ||
  `${process.env.BACKEND_URL?.replace(/\/+$/, "") ?? ""}/pservice`;

export async function GET(
  request: Request,
  context: { params: Promise<{ checkoutId: string }> }
) {
  try {
    const params = await context.params;
    const authHeader = request.headers.get("authorization");

    if (!authHeader) {
      return NextResponse.json(
        { message: "Authentication required" },
        { status: 401 }
      );
    }

    // Point to the new Stripe-aware endpoint
    const backendUrl = `${PAYMENT_SERVICE_URL}/api/v1/auth/stripe/verify/${encodeURIComponent(params.checkoutId)}`;

    const response = await fetch(backendUrl, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: authHeader,
        "ngrok-skip-browser-warning": "true",
      },
    });

    const rawResponse = await response.text();
    let data;
    try {
      data = JSON.parse(rawResponse);
    } catch {
      data = { message: rawResponse || "Verification failed" };
    }

    if (!response.ok) {
      return NextResponse.json(
        { message: data.message || "Payment verification failed" },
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
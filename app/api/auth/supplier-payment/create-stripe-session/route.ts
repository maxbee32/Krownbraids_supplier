// app/api/auth/supplier-payment/create-stripe-session/route.ts
import { NextResponse } from "next/server";

const PAYMENT_SERVICE_URL =
  process.env.PAYMENT_SERVICE_URL ||
  `${process.env.BACKEND_URL?.replace(/\/+$/, "") ?? ""}/pservice`;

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

    // ─────────────────────────────────────────
    // Validate required fields
    // ─────────────────────────────────────────
    if (!body.planId) {
      return NextResponse.json(
        { message: "Plan ID is required" },
        { status: 400 }
      );
    }

    if (!body.supplierId) {
      console.error("Supplier API request issue");
      return NextResponse.json(
        { message: "Supplier ID is required" },
        { status: 400 }
      );
    }

    const backendUrl = `${PAYMENT_SERVICE_URL}/api/v1/auth/stripe/create-embedded-session`;
    ;

    // Force the userType so this route can only ever create supplier sessions
    const payload = {
      userType: "SUPPLIER",
      supplierId: body.supplierId,
      planId: body.planId,
      billingCycle: body.billingCycle || "monthly",
      paymentType: "SUBSCRIPTION",
      email: body.email,
    };

    const response = await fetch(backendUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: authHeader,
        "ngrok-skip-browser-warning": "true",
      },
      body: JSON.stringify(payload),
    });

    const rawResponse = await response.text();
    ;

    let data;
    try {
      data = JSON.parse(rawResponse);
    } catch {
      data = { message: rawResponse || "Failed to create Stripe session" };
    }

    if (!response.ok) {
      return NextResponse.json(
        { message: data.error || data.message || "Failed to create session" },
        { status: response.status }
      );
    }

    // Returns: { clientSecret: "cs_test_...", sessionId: "cs_test_..." }
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("Supplier API request issue");
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
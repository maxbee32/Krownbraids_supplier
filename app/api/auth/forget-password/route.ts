// app/api/auth/forget-password/route.ts
import { NextResponse } from "next/server";

const BACKEND_URL =
  `${process.env.BACKEND_URL?.replace(/\/+$/, "") ?? ""}/supservice/api/v1/auth`;

export async function POST(request: Request) {
  try {
    const body = await request.json();

    ;
    ;

    if (!body.email) {
      return NextResponse.json(
        { message: "Email is required" },
        { status: 400 }
      );
    }

    const backendUrl = `${BACKEND_URL}/suppliers/forgot-password`;
    ;

    const response = await fetch(backendUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "ngrok-skip-browser-warning": "true",
      },
      body: JSON.stringify({
        email: body.email,
      }),
      cache: "no-store",
    });

    const rawResponse = await response.text();
    ;
    ;

    let data;
    try {
      data = JSON.parse(rawResponse);
    } catch {
      data = {
        message:
          rawResponse ||
          "If an account exists for that email, a verification code has been sent.",
      };
    }

    // The backend always returns 200 for enumeration safety.
    // Forward that 200 to the client even if the email doesn't exist —
    // the message already conveys "we sent a code if the account exists."
    return NextResponse.json(
      {
        success: true,
        message:
          data?.message ||
          "If an account exists for that email, a verification code has been sent.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Supplier API request issue");
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
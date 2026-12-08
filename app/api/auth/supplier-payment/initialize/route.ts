import { NextResponse } from "next/server";

export function POST() {
  return NextResponse.json(
    { message: "This payment endpoint has been retired. Start a Stripe checkout instead." },
    { status: 410 }
  );
}

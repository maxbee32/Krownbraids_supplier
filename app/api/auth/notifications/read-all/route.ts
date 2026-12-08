// app/api/auth/notifications/read-all/route.ts
import { NextResponse } from "next/server";

const NOTIFICATION_SERVICE_URL =
  process.env.NOTIFICATION_SERVICE_URL ||
  `${process.env.BACKEND_URL?.replace(/\/+$/, "") ?? ""}/nservice`;

export async function PATCH(request: Request) {
  const auth = request.headers.get("authorization");
  if (!auth || !auth.startsWith("Bearer ")) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const res = await fetch(
    `${NOTIFICATION_SERVICE_URL}/api/v1/auth/notifications/read-all`,
    {
      method: "PATCH",
      headers: {
        Authorization: auth,
        "ngrok-skip-browser-warning": "true",
      },
    }
  );

  const data = await res.json().catch(() => ({}));
  return NextResponse.json(data, { status: res.status });
}
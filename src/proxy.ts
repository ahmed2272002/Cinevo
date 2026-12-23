import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function isAccountResponse(value: unknown): value is { id: number } {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "number"
  );
}

export async function proxy(request: NextRequest) {
  const sessionId = request.cookies.get("tmdb_session_id")?.value;
  const baseUrl = process.env.TMDB_BASE_URL;
  const apiToken = process.env.TMDB_API_TOKEN;

  if (!sessionId || !baseUrl || !apiToken) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  try {
    const response = await fetch(
      `${baseUrl}/account?session_id=${encodeURIComponent(sessionId)}`,
      {
        headers: {
          accept: "application/json",
          Authorization: `Bearer ${apiToken}`,
        },
        cache: "no-store",
      }
    );

    if (!response.ok || !isAccountResponse(await response.json())) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  } catch (error) {
    console.error("Protected Route Authentication Error:", error);
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/account/:path*"],
};

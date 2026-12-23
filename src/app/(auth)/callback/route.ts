
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const requestToken = searchParams.get("request_token");
    const approved = searchParams.get("approved");

    // Check if user approved the authentication
    if (approved !== "true" || !requestToken) {
      return NextResponse.redirect(
        new URL("/login?error=authentication_denied", request.url)
      );
    }

    // Create TMDB Session
    const response = await fetch(
      `${process.env.TMDB_BASE_URL}/authentication/session/new`,
      {
        method: "POST",
        headers: {
          accept: "application/json",
          "content-type": "application/json",
          Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`,
        },
        body: JSON.stringify({
          request_token: requestToken,
        }),
        cache: "no-store",
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success || !data.session_id) {
      console.error("TMDB Session Error:", data);

      return NextResponse.redirect(
        new URL("/login?error=session_failed", request.url)
      );
    }

    // Redirect to Home
    const redirectResponse = NextResponse.redirect(
      new URL("/", request.url)
    );

    // Store Session ID securely
    redirectResponse.cookies.set("tmdb_session_id", data.session_id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return redirectResponse;

  } catch (error) {
    console.error("Callback Error:", error);

    return NextResponse.redirect(
      new URL("/login?error=callback_failed", request.url)
    );
  }
}

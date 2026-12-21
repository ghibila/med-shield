import { NextResponse } from "next/server";
import {
  authenticateUser,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth";
import type { UserRole } from "@/types/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
      expectedRole?: UserRole;
    };

    const result = await authenticateUser({
      email: body.email || "",
      password: body.password || "",
      expectedRole: body.expectedRole,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 401 });
    }

    const token = signSessionToken(result.user);
    const response = NextResponse.json({ user: result.user });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Invalid login request." }, { status: 400 });
  }
}

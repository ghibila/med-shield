import { NextResponse } from "next/server";
import {
  getCurrentUser,
  registerUser,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth";
import type { RegisterPayload } from "@/types/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RegisterPayload;
    const currentUser = await getCurrentUser();
    const createdByEmployee = currentUser?.role === "EMPLOYEE";

    const result = await registerUser(body, { createdByEmployee });
    if (!result.ok) {
      return NextResponse.json(
        { error: "Registration validation failed", details: result.errors },
        { status: 400 }
      );
    }

    // If an employee created another employee while logged in, keep current employee's cookie
    if (createdByEmployee && body.role === "EMPLOYEE") {
      return NextResponse.json({ user: result.user, createdByAdmin: true }, { status: 201 });
    }

    const token = signSessionToken(result.user);
    const response = NextResponse.json({ user: result.user }, { status: 201 });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Invalid registration payload." }, { status: 400 });
  }
}

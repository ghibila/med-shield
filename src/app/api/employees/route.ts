import { NextResponse } from "next/server";
import {
  getCurrentUser,
  listEmployees,
  setEmployeeActiveStatus,
} from "@/lib/auth";

export async function GET() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  if (currentUser.role !== "EMPLOYEE") {
    return NextResponse.json(
      { error: "Forbidden: Employee Management role required" },
      { status: 403 }
    );
  }

  const employees = await listEmployees();
  return NextResponse.json({ employees });
}

export async function PATCH(request: Request) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  if (currentUser.role !== "EMPLOYEE") {
    return NextResponse.json(
      { error: "Forbidden: Employee Management role required" },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as { userId?: string; active?: boolean };
    if (!body.userId || typeof body.active !== "boolean") {
      return NextResponse.json({ error: "userId and active boolean are required." }, { status: 400 });
    }
    if (body.userId === currentUser.id && !body.active) {
      return NextResponse.json(
        { error: "You cannot deactivate your own active session account." },
        { status: 400 }
      );
    }

    const result = await setEmployeeActiveStatus(body.userId, body.active);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 404 });
    }

    return NextResponse.json({ employee: result.employee });
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}

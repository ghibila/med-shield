import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  createOrder,
  getAllOrders,
  getOrdersForUser,
  type CreateOrderInput,
} from "@/lib/store";

export async function GET() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  if (currentUser.role === "EMPLOYEE") {
    const orders = await getAllOrders();
    return NextResponse.json({ orders });
  }

  const orders = await getOrdersForUser(currentUser.id, currentUser.email);
  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  try {
    const currentUser = await getCurrentUser();
    const body = (await request.json()) as CreateOrderInput;
    const result = await createOrder({
      ...body,
      userId: currentUser?.id,
      userRole: currentUser?.role,
    });
    if (!result.ok) {
      return NextResponse.json(
        { error: "Order validation failed", details: result.errors },
        { status: 400 }
      );
    }
    return NextResponse.json({ order: result.order }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }
}

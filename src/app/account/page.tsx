import Link from "next/link";
import { redirect } from "next/navigation";
import {
  BriefcaseMedical,
  Building2,
  FileText,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { formatInr } from "@/lib/pricing";
import { getAllOrders, getOrdersForUser } from "@/lib/store";
import { ROLE_LABELS } from "@/types/auth";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/account");
  }

  const orders =
    user.role === "EMPLOYEE"
      ? await getAllOrders()
      : await getOrdersForUser(user.id, user.email);

  const RoleIcon =
    user.role === "B2B_ENTERPRISE"
      ? Building2
      : user.role === "EMPLOYEE"
      ? BriefcaseMedical
      : UserRound;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700 border border-teal-200">
              <RoleIcon className="h-6 w-6" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-bold text-white">
                <ShieldCheck className="h-3 w-3 text-emerald-400" />
                {ROLE_LABELS[user.role]}
              </span>
              <h1 className="mt-1.5 text-2xl font-bold text-slate-900">{user.fullName}</h1>
              <p className="text-xs text-slate-500">
                {user.email} • {user.phone}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {user.role === "EMPLOYEE" ? (
              <Link
                href="/admin"
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
              >
                Open Ops & Employee Admin →
              </Link>
            ) : (
              <Link
                href="/"
                className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800"
              >
                Browse {user.role === "B2B_ENTERPRISE" ? "B2B Bulk" : "Retail"} Catalog →
              </Link>
            )}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 border-t border-slate-100 pt-4 text-xs">
          {user.role === "B2B_ENTERPRISE" && (
            <>
              <div className="rounded-xl bg-sky-50 p-3 border border-sky-100">
                <div className="text-sky-700 font-semibold">Organization</div>
                <div className="mt-0.5 font-bold text-slate-900">{user.organizationName}</div>
              </div>
              <div className="rounded-xl bg-sky-50 p-3 border border-sky-100">
                <div className="text-sky-700 font-semibold">Verified GSTIN</div>
                <div className="mt-0.5 font-mono font-bold text-slate-900">{user.gstin}</div>
              </div>
              <div className="rounded-xl bg-sky-50 p-3 border border-sky-100">
                <div className="text-sky-700 font-semibold">Enterprise License Ref</div>
                <div className="mt-0.5 font-mono text-slate-800">
                  {user.enterpriseLicenseRef || "Not provided"}
                </div>
              </div>
            </>
          )}

          {user.role === "EMPLOYEE" && (
            <>
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                <div className="text-slate-500 font-semibold">Employee ID</div>
                <div className="mt-0.5 font-mono font-bold text-slate-900">{user.employeeId}</div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                <div className="text-slate-500 font-semibold">Department</div>
                <div className="mt-0.5 font-bold text-slate-900">{user.department}</div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                <div className="text-slate-500 font-semibold">Designation</div>
                <div className="mt-0.5 font-semibold text-slate-800">
                  {user.designation || "Operations Staff"}
                </div>
              </div>
            </>
          )}

          {user.role === "B2C_RETAIL" && (
            <div className="sm:col-span-3 rounded-xl bg-slate-50 p-3 border border-slate-200">
              <div className="text-slate-500 font-semibold">Saved Delivery Address</div>
              <div className="mt-0.5 text-slate-800">
                {user.defaultAddress || "No saved address yet — enter at checkout."}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center gap-2 text-base font-bold text-slate-900">
          <FileText className="h-4 w-4 text-teal-700" />
          {user.role === "EMPLOYEE" ? "All Platform Orders" : "Your Order & Invoice History"} (
          {orders.length})
        </div>

        {orders.length === 0 ? (
          <p className="text-xs text-slate-500">
            No orders found for this account yet. Add devices from the catalog and complete checkout to
            generate a Form MD-42 & GST invoice.
          </p>
        ) : (
          <div className="space-y-2.5">
            {orders.map((order) => (
              <div
                key={order.orderId}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3.5 text-xs"
              >
                <div>
                  <div className="font-bold text-slate-900">
                    {order.orderId} • {order.organizationName || order.customerName}
                  </div>
                  <div className="text-slate-500">
                    {new Date(order.createdAt).toLocaleString("en-IN")} • {order.buyerMode} •{" "}
                    {order.items.length} item(s)
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-slate-900">{formatInr(order.grandTotalInr)}</div>
                  <div className="text-[11px] text-emerald-700">{order.paymentStatus}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

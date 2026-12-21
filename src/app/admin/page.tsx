import Link from "next/link";
import { BriefcaseMedical, Lock, ShieldAlert } from "lucide-react";
import { AdminClient } from "@/components/AdminClient";
import { getCurrentUser, listEmployees } from "@/lib/auth";
import { getAllOrders, getAllProducts } from "@/lib/store";
import { ROLE_LABELS } from "@/types/auth";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const currentUser = await getCurrentUser();

  if (!currentUser || currentUser.role !== "EMPLOYEE") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-amber-400">
            {currentUser ? <ShieldAlert className="h-7 w-7" /> : <Lock className="h-7 w-7" />}
          </div>

          <div className="space-y-2">
            <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
              Role-Restricted Portal • Employee Management Required
            </span>
            <h1 className="text-2xl font-bold text-slate-900">
              {currentUser
                ? "Employee Management Access Required"
                : "Sign In to Ops & Employee Admin"}
            </h1>
            <p className="text-sm text-slate-600">
              {currentUser ? (
                <>
                  You are currently signed in as{" "}
                  <strong>{ROLE_LABELS[currentUser.role]}</strong> ({currentUser.email}). Ops &amp;
                  JIT Admin, CDSCO SKU onboarding, and Employee Management are restricted to internal
                  staff accounts.
                </>
              ) : (
                "This portal contains wholesale unit costs, CDSCO SKU onboarding controls, order ledgers, and Employee Management tools. Please sign in with an Employee Management account."
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/login?role=EMPLOYEE&next=/admin"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800"
            >
              <BriefcaseMedical className="h-4 w-4 text-emerald-400" />
              Employee Management Login
            </Link>
            <Link
              href="/"
              className="inline-flex items-center rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Return to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const [products, orders, employees] = await Promise.all([
    getAllProducts(),
    getAllOrders(),
    listEmployees(),
  ]);

  return (
    <AdminClient
      currentEmployee={currentUser}
      initialProducts={products}
      initialOrders={orders}
      initialEmployees={employees}
    />
  );
}

"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  BriefcaseMedical,
  Building2,
  KeyRound,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import type { SessionUser, UserRole } from "@/types/auth";

const ROLE_META: Record<
  UserRole,
  {
    title: string;
    shortTitle: string;
    subtitle: string;
    badge: string;
    demoEmail: string;
    demoPassword: string;
    defaultRedirect: string;
    accentClass: string;
    benefits: string[];
  }
> = {
  B2C_RETAIL: {
    title: "B2C / Retail Login",
    shortTitle: "B2C / Retail",
    subtitle: "For individual patients & home-care buyers purchasing Class A/B devices & orthopaedic supports.",
    badge: "Patient & Home Care",
    demoEmail: "retail@medshield.in",
    demoPassword: "Retail@123",
    defaultRedirect: "/",
    accentClass: "border-teal-600 bg-teal-50 text-teal-900",
    benefits: [
      "Retail pricing with transparent GST breakdown",
      "30/60-day recurring consumable refill tracking",
      "Fast checkout with saved shipping address",
    ],
  },
  B2B_ENTERPRISE: {
    title: "B2B / Enterprise Login",
    shortTitle: "B2B / Enterprise",
    subtitle: "For clinics, hospitals, pharmacies & bulk procurement teams requiring GSTIN tax credit.",
    badge: "Clinic & Hospital Portal",
    demoEmail: "procurement@citycareclinic.in",
    demoPassword: "Enterprise@123",
    defaultRedirect: "/",
    accentClass: "border-sky-600 bg-sky-50 text-sky-900",
    benefits: [
      "Automatic B2B bulk volume slab pricing across SKUs",
      "Pre-filled Buyer GSTIN & organization tax invoicing",
      "NEFT / Purchase Order (PO) payment rail enabled",
    ],
  },
  EMPLOYEE: {
    title: "Employee Management Login",
    shortTitle: "Employee Mgmt",
    subtitle: "Internal access for Compliance Officers, JIT Procurement, Warehouse & Finance staff.",
    badge: "Internal Operations",
    demoEmail: "ops.admin@medshield.in",
    demoPassword: "Employee@123",
    defaultRedirect: "/admin",
    accentClass: "border-slate-900 bg-slate-900 text-white",
    benefits: [
      "Full Ops & JIT Admin portal (/admin) access",
      "CDSCO SKU onboarding guardrail & compliance audit",
      "Employee roster activation & all-order ledger",
    ],
  },
};

export function LoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setCurrentUser } = useStore();

  const paramRole = searchParams.get("role");
  const initialRole: UserRole =
    paramRole === "B2B_ENTERPRISE" || paramRole === "EMPLOYEE" || paramRole === "B2C_RETAIL"
      ? paramRole
      : "B2C_RETAIL";

  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const meta = ROLE_META[selectedRole];

  const handleRoleSwitch = (role: UserRole) => {
    setSelectedRole(role);
    setError("");
  };

  const fillDemoCredentials = () => {
    setEmail(meta.demoEmail);
    setPassword(meta.demoPassword);
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          expectedRole: selectedRole,
        }),
      });

      const data = (await response.json()) as { user?: SessionUser; error?: string };
      if (!response.ok || !data.user) {
        setError(data.error || "Sign in failed.");
        return;
      }

      setCurrentUser(data.user);
      const nextUrl = searchParams.get("next");
      router.push(nextUrl || meta.defaultRedirect);
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-8">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800 ring-1 ring-teal-200">
          <ShieldCheck className="h-3.5 w-3.5" />
          Role-Based Portal Access
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          Sign In to MedShield India
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl mx-auto">
          Choose your portal below — Retail patients, B2B enterprise clinics/hospitals, or internal
          Employee Management operations.
        </p>
      </div>

      {/* 3 Role Tabs */}
      <div className="grid gap-3 sm:grid-cols-3" role="tablist" aria-label="Login Role Portals">
        {(["B2C_RETAIL", "B2B_ENTERPRISE", "EMPLOYEE"] as UserRole[]).map((role) => {
          const item = ROLE_META[role];
          const active = selectedRole === role;
          const Icon =
            role === "B2C_RETAIL"
              ? UserRound
              : role === "B2B_ENTERPRISE"
              ? Building2
              : BriefcaseMedical;

          return (
            <button
              key={role}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleRoleSwitch(role)}
              className={`text-left rounded-2xl border p-4 transition cursor-pointer ${
                active
                  ? item.accentClass + " shadow-sm"
                  : "border-slate-200 bg-white text-slate-800 hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between">
                <Icon className="h-5 w-5" />
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                    active && role === "EMPLOYEE"
                      ? "bg-white/15 text-emerald-300"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {item.badge}
                </span>
              </div>
              <div className="mt-2.5 text-sm font-bold">{item.title}</div>
              <p
                className={`mt-1 text-xs ${
                  active && role === "EMPLOYEE" ? "text-slate-300" : "text-slate-500"
                }`}
              >
                {item.shortTitle} portal
              </p>
            </button>
          );
        })}
      </div>

      {/* Login Form + Role Context */}
      <div className="grid gap-6 lg:grid-cols-5">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-3 rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 space-y-5 shadow-2xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">{meta.title}</h2>
              <p className="text-xs text-slate-500">{meta.subtitle}</p>
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Email Address *</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={meta.demoEmail}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Password *</label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-teal-800 disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Signing In..." : `Sign In to ${meta.shortTitle}`}
            <ArrowRight className="h-4 w-4" />
          </button>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-slate-600 border-t border-slate-100">
            <span>Need a new {meta.shortTitle} account?</span>
            <Link
              href={`/register?role=${selectedRole}`}
              className="font-bold text-teal-700 hover:text-teal-800 underline"
            >
              Register for {meta.shortTitle} →
            </Link>
          </div>
        </form>

        {/* Role Privileges & Demo Autofill Card */}
        <aside className="lg:col-span-2 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              What {meta.shortTitle} Unlocks
            </h3>
            <ul className="space-y-2 text-xs text-slate-600">
              {meta.benefits.map((b) => (
                <li key={b} className="flex items-start gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-950">
              <KeyRound className="h-4 w-4 text-amber-700" />
              Demo Account ({meta.shortTitle})
            </div>
            <div className="rounded-lg bg-white p-3 border border-amber-200 font-mono text-[11px] text-slate-800 space-y-1">
              <div>Email: {meta.demoEmail}</div>
              <div>Password: {meta.demoPassword}</div>
            </div>
            <button
              type="button"
              onClick={fillDemoCredentials}
              className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 cursor-pointer"
            >
              Fill {meta.shortTitle} Demo Credentials
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

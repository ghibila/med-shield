"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  BriefcaseMedical,
  Building2,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { isValidGstin } from "@/lib/compliance";
import type { EmployeeDepartment, SessionUser, UserRole } from "@/types/auth";

const DEPARTMENTS: EmployeeDepartment[] = [
  "Compliance & QA",
  "JIT Procurement",
  "Warehouse & Dispatch",
  "Finance & GST",
  "Executive Ops",
];

export function RegisterClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setCurrentUser } = useStore();

  const paramRole = searchParams.get("role");
  const initialRole: UserRole =
    paramRole === "B2B_ENTERPRISE" || paramRole === "EMPLOYEE" || paramRole === "B2C_RETAIL"
      ? paramRole
      : "B2C_RETAIL";

  const [role, setRole] = useState<UserRole>(initialRole);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [defaultAddress, setDefaultAddress] = useState("");

  // B2B / Enterprise fields
  const [organizationName, setOrganizationName] = useState("");
  const [gstin, setGstin] = useState("");
  const [enterpriseLicenseRef, setEnterpriseLicenseRef] = useState("");

  // Employee Management fields
  const [employeeId, setEmployeeId] = useState("");
  const [department, setDepartment] = useState<EmployeeDepartment>("Compliance & QA");
  const [designation, setDesignation] = useState("");
  const [employeeInviteCode, setEmployeeInviteCode] = useState("");

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const gstinTrimmed = gstin.trim().toUpperCase();
  const gstinValid = role !== "B2B_ENTERPRISE" || !gstinTrimmed || isValidGstin(gstinTrimmed);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors([]);
    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          fullName,
          email,
          phone,
          password,
          defaultAddress: defaultAddress || undefined,
          organizationName: role === "B2B_ENTERPRISE" ? organizationName : undefined,
          gstin: role === "B2B_ENTERPRISE" ? gstinTrimmed : undefined,
          enterpriseLicenseRef: role === "B2B_ENTERPRISE" ? enterpriseLicenseRef : undefined,
          employeeId: role === "EMPLOYEE" ? employeeId : undefined,
          department: role === "EMPLOYEE" ? department : undefined,
          designation: role === "EMPLOYEE" ? designation : undefined,
          employeeInviteCode: role === "EMPLOYEE" ? employeeInviteCode : undefined,
        }),
      });

      const data = (await response.json()) as {
        user?: SessionUser;
        details?: string[];
        error?: string;
      };

      if (!response.ok || !data.user) {
        setErrors(data.details ?? [data.error ?? "Registration failed."]);
        return;
      }

      setCurrentUser(data.user);
      router.push(data.user.role === "EMPLOYEE" ? "/admin" : "/account");
      router.refresh();
    } catch {
      setErrors(["Network error while registering account."]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-7">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200">
          <ShieldCheck className="h-3.5 w-3.5" />
          Role-Based Account Registration
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          Create Your MedShield India Account
        </h1>
        <p className="text-sm text-slate-600">
          Register as a Retail Buyer (B2C), Verified Clinic / Enterprise (B2B), or Internal Employee.
        </p>
      </div>

      {/* Role Picker */}
      <div className="grid gap-3 sm:grid-cols-3">
        {(
          [
            {
              key: "B2C_RETAIL" as UserRole,
              label: "B2C / Retail Registration",
              sub: "Individual patient & home care",
              icon: UserRound,
            },
            {
              key: "B2B_ENTERPRISE" as UserRole,
              label: "B2B / Enterprise Registration",
              sub: "Clinic, hospital & GSTIN bulk buyer",
              icon: Building2,
            },
            {
              key: "EMPLOYEE" as UserRole,
              label: "Employee Management",
              sub: "Internal Ops, QA & JIT staff",
              icon: BriefcaseMedical,
            },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = role === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setRole(item.key);
                setErrors([]);
              }}
              className={`text-left rounded-2xl border p-4 transition cursor-pointer ${
                active
                  ? "border-teal-700 bg-teal-50 text-teal-950 ring-2 ring-teal-200"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
              }`}
            >
              <Icon className="h-5 w-5 text-teal-700" />
              <div className="mt-2 text-sm font-bold">{item.label}</div>
              <div className="text-xs text-slate-500">{item.sub}</div>
            </button>
          );
        })}
      </div>

      {/* Registration Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5 shadow-2xs"
      >
        {errors.length > 0 && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800 space-y-1">
            <div className="flex items-center gap-1.5 font-bold">
              <AlertCircle className="h-4 w-4" />
              Unable to complete registration:
            </div>
            <ul className="list-disc pl-5">
              {errors.map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Full Name *</label>
            <input
              required
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Dr. Priya Nair"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Phone Number *</label>
            <input
              required
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98XXXXXXXX"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Email Address *</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@domain.in"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Password (min 8 chars) *
            </label>
            <input
              required
              minLength={8}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* B2B / Enterprise Specific Fields */}
        {role === "B2B_ENTERPRISE" && (
          <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-4 space-y-4">
            <div className="text-xs font-bold uppercase tracking-wide text-sky-900">
              Enterprise / Clinic Verification Details
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Clinic / Hospital / Pharmacy Name *
                </label>
                <input
                  required
                  type="text"
                  value={organizationName}
                  onChange={(e) => setOrganizationName(e.target.value)}
                  placeholder="e.g. Apex Multi-Speciality Clinic"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  15-Character Indian GSTIN *
                </label>
                <input
                  required
                  type="text"
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value.toUpperCase())}
                  placeholder="27AABCU9603R1ZM"
                  className={`mt-1 w-full rounded-xl border bg-white px-3 py-2 font-mono text-sm ${
                    gstinValid ? "border-slate-300" : "border-rose-500"
                  }`}
                />
                {!gstinValid && (
                  <p className="mt-1 text-[11px] text-rose-600">
                    Must match 15-character Indian GSTIN format.
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Clinic / Drug License Ref (Optional)
                </label>
                <input
                  type="text"
                  value={enterpriseLicenseRef}
                  onChange={(e) => setEnterpriseLicenseRef(e.target.value)}
                  placeholder="e.g. MH-20B-11042"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {/* Employee Management Specific Fields */}
        {role === "EMPLOYEE" && (
          <div className="rounded-xl border border-slate-300 bg-slate-50 p-4 space-y-4">
            <div className="text-xs font-bold uppercase tracking-wide text-slate-900">
              Internal Employee Management Credentials
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Employee ID *</label>
                <input
                  required
                  type="text"
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value.toUpperCase())}
                  placeholder="EMP-1005"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Department *</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value as EmployeeDepartment)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Designation</label>
                <input
                  type="text"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  placeholder="e.g. CDSCO QA Specialist"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Employee Invite Code *
                </label>
                <input
                  required
                  type="text"
                  value={employeeInviteCode}
                  onChange={(e) => setEmployeeInviteCode(e.target.value)}
                  placeholder="MS-EMP-2026"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Test invite code: <code className="font-mono font-semibold">MS-EMP-2026</code>
                </p>
              </div>
            </div>
          </div>
        )}

        {role !== "EMPLOYEE" && (
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Default Delivery Address (Optional)
            </label>
            <textarea
              rows={2}
              value={defaultAddress}
              onChange={(e) => setDefaultAddress(e.target.value)}
              placeholder="Street, City, State, PIN Code"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !gstinValid}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-teal-800 disabled:opacity-50 cursor-pointer"
        >
          {loading ? "Creating Account..." : "Register & Continue"}
          <ArrowRight className="h-4 w-4" />
        </button>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-slate-600 border-t border-slate-100">
          <span>Already registered?</span>
          <Link
            href={`/login?role=${role}`}
            className="font-bold text-teal-700 hover:text-teal-800 underline"
          >
            Go to Role Login →
          </Link>
        </div>
      </form>
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  LogIn,
  LogOut,
  ShieldCheck,
  ShoppingCart,
  UserCheck,
  UserPlus,
  UserRound,
} from "lucide-react";
import { COMPLIANCE_CONFIG } from "@/config/compliance";
import { useStore } from "@/context/StoreContext";
import { ROLE_LABELS } from "@/types/auth";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    currentUser,
    logout,
    buyerMode,
    setBuyerMode,
    totalCartUnits,
    setIsCartOpen,
  } = useStore();

  const navLinks = [
    { href: "/", label: "Catalog" },
    { href: "/compliance", label: "Compliance & MD-42" },
    { href: "/admin", label: "Ops & JIT Admin" },
    { href: "/checkout", label: "GST Checkout" },
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      {/* Top regulatory ticker */}
      <div className="bg-slate-900 px-4 py-1.5 text-xs text-slate-200">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
            <span>
              <strong>Form MD-42:</strong> {COMPLIANCE_CONFIG.formMd42Number}
            </span>
          </div>
          <div className="flex items-center gap-3 text-slate-300">
            <span>GSTIN: {COMPLIANCE_CONFIG.gstin}</span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline">100% CDSCO-Registered Manufacturers & Importers</span>
          </div>
        </div>
      </div>

      {/* Main navigation */}
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-600 text-white shadow-xs">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-base font-bold tracking-tight text-slate-900">
                {COMPLIANCE_CONFIG.brandName}
              </div>
              <div className="text-[11px] font-medium text-slate-500">
                Class A/B Devices & Orthopaedic Care
              </div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    active
                      ? "bg-teal-50 text-teal-800"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* B2C / B2B Mode Switcher */}
          <div
            className="flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs font-semibold"
            role="group"
            aria-label="Buyer Mode"
          >
            <button
              type="button"
              onClick={() => setBuyerMode("B2C")}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition cursor-pointer ${
                buyerMode === "B2C"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <UserRound className="h-3.5 w-3.5" />
              Patient (B2C)
            </button>
            <button
              type="button"
              onClick={() => setBuyerMode("B2B")}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition cursor-pointer ${
                buyerMode === "B2B"
                  ? "bg-teal-700 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Building2 className="h-3.5 w-3.5" />
              Clinic / Hospital (B2B)
            </button>
          </div>

          {/* Role-Based Auth Controls */}
          {currentUser ? (
            <div className="flex items-center gap-1.5">
              <Link
                href="/account"
                className="flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
              >
                <UserCheck className="h-3.5 w-3.5 text-emerald-700" />
                <span className="max-w-28 truncate">{currentUser.fullName}</span>
                <span className="hidden sm:inline rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                  {ROLE_LABELS[currentUser.role]}
                </span>
              </Link>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  router.refresh();
                }}
                title="Sign out"
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <Link
                href="/login"
                className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                  pathname === "/login"
                    ? "border-teal-700 bg-teal-50 text-teal-800"
                    : "border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <LogIn className="h-3.5 w-3.5" />
                Login
              </Link>
              <Link
                href="/register"
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                  pathname === "/register"
                    ? "bg-teal-800 text-white"
                    : "bg-teal-700 text-white hover:bg-teal-800"
                }`}
              >
                <UserPlus className="h-3.5 w-3.5" />
                Register
              </Link>
            </div>
          )}

          {/* Cart Button */}
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="relative flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 cursor-pointer"
          >
            <ShoppingCart className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-teal-500 px-1.5 text-xs font-bold text-slate-950">
              {totalCartUnits}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      <div className="flex md:hidden border-t border-slate-100 px-4 py-2 gap-2 overflow-x-auto">
        {navLinks.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium ${
                active ? "bg-teal-50 text-teal-800" : "text-slate-600"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </div>
    </header>
  );
}

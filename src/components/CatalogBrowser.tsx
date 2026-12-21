"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  BadgeCheck,
  Building2,
  Layers,
  PackageCheck,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { ProductIllustration } from "@/components/ProductIllustration";
import { RISK_TIER_METADATA } from "@/config/compliance";
import { useStore } from "@/context/StoreContext";
import { formatInr, getEffectiveUnitPriceInr } from "@/lib/pricing";
import type { Product, RiskClass } from "@/types/catalog";

type TierFilter = "ALL" | RiskClass;
type OperationalFilter = "ALL" | "JIT" | "CONSUMABLES" | "HOOK_DEVICES";

export function CatalogBrowser({ products }: { products: Product[] }) {
  const { buyerMode, setBuyerMode, addToCart } = useStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [tierFilter, setTierFilter] = useState<TierFilter>("ALL");
  const [opsFilter, setOpsFilter] = useState<OperationalFilter>("ALL");

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (tierFilter !== "ALL" && p.riskClass !== tierFilter) return false;
      if (opsFilter === "JIT" && p.sourcingModel !== "JIT_DISTRIBUTOR") return false;
      if (opsFilter === "CONSUMABLES" && !p.isConsumable) return false;
      if (opsFilter === "HOOK_DEVICES" && !p.isHookDevice) return false;

      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.cdscoLicenseNumber.toLowerCase().includes(q) ||
        p.manufacturerName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, searchQuery, tierFilter, opsFilter]);

  const countsByTier = useMemo(() => {
    return {
      "Class A": products.filter((p) => p.riskClass === "Class A").length,
      "Class B": products.filter((p) => p.riskClass === "Class B").length,
      "Orthopaedic Support": products.filter((p) => p.riskClass === "Orthopaedic Support").length,
    };
  }, [products]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      {/* Hero Banner */}
      <section className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950 p-6 sm:p-8 text-white shadow-lg">
        <div className="grid gap-6 lg:grid-cols-3 lg:items-center">
          <div className="lg:col-span-2 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              CDSCO-Verified Medical Devices & Orthopaedic Storefront
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">
              Regulated Class A/B Diagnostics & High-Margin Orthopaedic Care
            </h1>

            <p className="max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed">
              Every SKU is sourced strictly from CDSCO-registered manufacturers or licensed importers with
              packaging license verification, Just-In-Time (JIT) low-inventory dispatch, and recurring
              consumables refills.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setBuyerMode(buyerMode === "B2C" ? "B2B" : "B2C")}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-sm transition hover:bg-teal-400 cursor-pointer"
              >
                <Building2 className="h-4 w-4" />
                {buyerMode === "B2B"
                  ? "Viewing Clinic/Hospital B2B Slab Pricing (Switch to B2C)"
                  : "Switch to Clinic / Hospital B2B Bulk Pricing"}
              </button>
              <Link
                href="/compliance"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/70 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
              >
                <BadgeCheck className="h-4 w-4 text-emerald-400" />
                View MD-42 & Compliance Checklist
              </Link>
            </div>
          </div>

          {/* 3-Pillar Operational Summary */}
          <div className="grid gap-3 rounded-xl border border-white/10 bg-white/5 p-4 text-xs">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-white">100% CDSCO License Traceability</div>
                <div className="text-slate-300">Manufacturer/Importer registration shown on every listing.</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Truck className="h-4 w-4 text-sky-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-white">Near-Zero Inventory JIT Model</div>
                <div className="text-slate-300">Small-batch & Medikabazaar JIT fulfillment keeps capital lean.</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <RefreshCw className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-white">The Consumables Hook</div>
                <div className="text-slate-300">Low-margin hook devices paired with 30-day high-margin strips.</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tier Selection Cards */}
      <section className="grid gap-4 md:grid-cols-3">
        {(["Class A", "Class B", "Orthopaedic Support"] as RiskClass[]).map((tier) => {
          const meta = RISK_TIER_METADATA[tier];
          const isSelected = tierFilter === tier;
          const borderAccent =
            tier === "Class A"
              ? "border-emerald-500 ring-2 ring-emerald-200"
              : tier === "Class B"
              ? "border-sky-500 ring-2 ring-sky-200"
              : "border-amber-500 ring-2 ring-amber-200";

          return (
            <button
              key={tier}
              type="button"
              onClick={() => setTierFilter(isSelected ? "ALL" : tier)}
              className={`text-left rounded-xl border bg-white p-4 transition cursor-pointer ${
                isSelected ? borderAccent : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">{meta.label}</span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  {countsByTier[tier]} SKUs
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-600">{meta.summary}</p>
              <p className="mt-2 text-[11px] font-medium text-slate-500">{meta.regulatoryNote}</p>
            </button>
          );
        })}
      </section>

      {/* Search & Operational Filters */}
      <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by device name, SKU, manufacturer, or CDSCO license number..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: "ALL", label: "All Sourcing" },
              { key: "JIT", label: "JIT Zero-Stock" },
              { key: "HOOK_DEVICES", label: "Hook Devices" },
              { key: "CONSUMABLES", label: "Repeat Consumables" },
            ] as const
          ).map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => setOpsFilter(chip.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                opsFilter === chip.key
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {chip.label}
            </button>
          ))}
          {tierFilter !== "ALL" && (
            <button
              type="button"
              onClick={() => setTierFilter("ALL")}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Clear Tier ({tierFilter})
            </button>
          )}
        </div>
      </section>

      {/* Product Grid */}
      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filteredProducts.map((product) => {
          const defaultQty = buyerMode === "B2B" && product.b2bTiers[0] ? product.b2bTiers[0].minQty : 1;
          const displayPrice = getEffectiveUnitPriceInr(product, buyerMode, defaultQty);
          const lowestB2b =
            product.b2bTiers.length > 0
              ? product.b2bTiers[product.b2bTiers.length - 1]
              : undefined;

          return (
            <article
              key={product.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs transition hover:shadow-md"
            >
              <div className="space-y-3">
                <Link href={`/products/${product.slug}`} className="block">
                  <ProductIllustration product={product} />
                </Link>

                {/* CDSCO License & Sourcing Metadata */}
                <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
                  <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 font-mono font-semibold text-emerald-800 ring-1 ring-emerald-200">
                    <ShieldCheck className="h-3 w-3" />
                    {product.cdscoLicenseNumber}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-semibold ${
                      product.sourcingModel === "JIT_DISTRIBUTOR"
                        ? "bg-purple-50 text-purple-800 ring-1 ring-purple-200"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {product.sourcingModel === "JIT_DISTRIBUTOR" ? (
                      <>
                        <Truck className="h-3 w-3" />
                        JIT ({product.leadTimeDays}d)
                      </>
                    ) : (
                      <>
                        <PackageCheck className="h-3 w-3" />
                        In Stock ({product.onHandUnits})
                      </>
                    )}
                  </span>
                </div>

                <div>
                  <div className="text-xs font-medium text-slate-500">
                    {product.manufacturerName} • SKU {product.sku}
                  </div>
                  <Link
                    href={`/products/${product.slug}`}
                    className="mt-0.5 block text-base font-bold text-slate-900 hover:text-teal-700"
                  >
                    {product.name}
                  </Link>
                  <p className="mt-1 text-xs text-slate-600 line-clamp-2">{product.shortDescription}</p>
                </div>

                {/* Operational Tags */}
                <div className="flex flex-wrap gap-1.5">
                  {product.isHookDevice && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-800">
                      <Layers className="h-3 w-3" />
                      Consumables Hook Device
                    </span>
                  )}
                  {product.isConsumable && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-800">
                      <RefreshCw className="h-3 w-3" />
                      {product.reorderIntervalDays ?? 30}-Day Repeat Refill
                    </span>
                  )}
                </div>
              </div>

              {/* Price & Actions */}
              <div className="mt-4 border-t border-slate-100 pt-3 space-y-3">
                <div className="flex items-end justify-between">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl font-bold text-slate-900">
                        {formatInr(displayPrice)}
                      </span>
                      <span className="text-xs text-slate-400 line-through">
                        {formatInr(product.mrpInr)}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {buyerMode === "B2B" && product.b2bTiers[0]
                        ? `B2B Tier (${defaultQty}+ units) • GST ${product.gstRatePercent}% incl.`
                        : `Incl. ${product.gstRatePercent}% GST • HSN ${product.hsnCode}`}
                    </div>
                  </div>

                  {lowestB2b && buyerMode === "B2C" && (
                    <div className="text-right text-[11px] text-teal-700 font-medium">
                      Clinic B2B from {formatInr(lowestB2b.unitPriceInr)}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href={`/products/${product.slug}`}
                    className="flex items-center justify-center rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    License & Specs
                  </Link>
                  <button
                    type="button"
                    onClick={() => addToCart(product.id, defaultQty, product.isConsumable)}
                    className="flex items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    {buyerMode === "B2B" ? `Add ${defaultQty} Units` : "Add to Cart"}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {filteredProducts.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-800">No verified devices match your filter.</p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing the search query or switching risk tiers.
          </p>
        </div>
      )}
    </div>
  );
}

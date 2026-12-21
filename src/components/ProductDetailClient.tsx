"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Package,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { ProductIllustration } from "@/components/ProductIllustration";
import { useStore } from "@/context/StoreContext";
import { formatInr, getEffectiveUnitPriceInr } from "@/lib/pricing";
import type { Product } from "@/types/catalog";

export function ProductDetailClient({
  product,
  compatibleConsumables,
}: {
  product: Product;
  compatibleConsumables: Product[];
}) {
  const { buyerMode, addToCart } = useStore();
  const initialQty = buyerMode === "B2B" && product.b2bTiers[0] ? product.b2bTiers[0].minQty : 1;
  const [qty, setQty] = useState(initialQty);
  const [subscribe, setSubscribe] = useState(product.isConsumable);

  const unitPrice = getEffectiveUnitPriceInr(product, buyerMode, qty);

  const handleAddStarterBundle = () => {
    addToCart(product.id, 1, false);
    for (const cons of compatibleConsumables) {
      addToCart(cons.id, 1, true);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Catalog
      </Link>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Left: Visual & Packaging CDSCO Verification Card */}
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <ProductIllustration product={product} />

            {/* Packaging Label / CDSCO Verification Preview */}
            <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-900">
                  <BadgeCheck className="h-4 w-4 text-emerald-700" />
                  CDSCO Packaging & Regulatory Verification
                </span>
                <span className="rounded bg-emerald-700 px-2 py-0.5 text-[10px] font-bold text-white">
                  VERIFIED SOURCE
                </span>
              </div>
              <dl className="grid gap-2 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-slate-500">CDSCO License Number</dt>
                  <dd className="font-mono font-bold text-slate-900">{product.cdscoLicenseNumber}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Manufacturer / OEM</dt>
                  <dd className="font-semibold text-slate-900">{product.manufacturerName}</dd>
                </div>
                {product.importerName && (
                  <div className="sm:col-span-2">
                    <dt className="text-slate-500">Licensed Importer</dt>
                    <dd className="font-semibold text-slate-900">{product.importerName}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-slate-500">Packaging Lot Format</dt>
                  <dd className="font-mono text-slate-800">{product.packagingLotFormat}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">HSN Code & GST Slab</dt>
                  <dd className="font-mono text-slate-800">
                    {product.hsnCode} ({product.gstRatePercent}% GST)
                  </dd>
                </div>
              </dl>
              <p className="border-t border-emerald-200/80 pt-2 text-xs text-emerald-950">
                <strong>Packaging Audit Note:</strong> {product.packagingVerificationNotes}
              </p>
            </div>
          </div>

          {/* Sourcing & Low-Inventory JIT Transparency */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Truck className="h-4 w-4 text-purple-700" />
              Fulfillment & Sourcing Channel
            </div>
            <div className="grid gap-2 text-xs sm:grid-cols-2 text-slate-600">
              <div>
                <span className="text-slate-400">Model:</span>{" "}
                <strong className="text-slate-800">
                  {product.sourcingModel === "JIT_DISTRIBUTOR"
                    ? "Just-In-Time (Zero/Minimal Stock)"
                    : "Small-Batch Verified Stock"}
                </strong>
              </div>
              <div>
                <span className="text-slate-400">Distributor:</span>{" "}
                <strong className="text-slate-800">{product.distributorSource}</strong>
              </div>
              <div>
                <span className="text-slate-400">Dispatch Lead Time:</span>{" "}
                <strong className="text-slate-800">{product.leadTimeDays} business day(s)</strong>
              </div>
              <div>
                <span className="text-slate-400">Current Warehouse Units:</span>{" "}
                <strong className="text-slate-800">{product.onHandUnits}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Pricing, B2B Slabs, Add to Cart & Consumables Hook */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-slate-900 px-2.5 py-0.5 font-semibold text-white">
                  {product.riskClass}
                </span>
                <span className="text-slate-500">SKU: {product.sku}</span>
              </div>
              <h1 className="mt-2 text-2xl font-bold text-slate-900">{product.name}</h1>
              <p className="mt-2 text-sm text-slate-600">{product.shortDescription}</p>
            </div>

            <ul className="space-y-1.5 text-sm text-slate-700">
              {product.highlights.map((hl) => (
                <li key={hl} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0" />
                  <span>{hl}</span>
                </li>
              ))}
            </ul>

            {/* Pricing Display */}
            <div className="rounded-xl bg-slate-50 p-4 border border-slate-200 space-y-3">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-3xl font-bold text-slate-900">{formatInr(unitPrice)}</span>
                  <span className="ml-2 text-sm text-slate-400 line-through">
                    MRP {formatInr(product.mrpInr)}
                  </span>
                </div>
                <span className="rounded-md bg-teal-100 px-2.5 py-1 text-xs font-bold text-teal-800">
                  {buyerMode} Rate
                </span>
              </div>

              {product.b2bTiers.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-slate-700 mb-1.5">
                    B2B Clinic / Hospital Volume Slabs:
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <div className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs">
                      <div className="text-slate-500">1–{(product.b2bTiers[0]?.minQty ?? 2) - 1} units</div>
                      <div className="font-bold text-slate-900">{formatInr(product.b2cPriceInr)}</div>
                    </div>
                    {product.b2bTiers.map((tier) => (
                      <button
                        key={tier.minQty}
                        type="button"
                        onClick={() => setQty(tier.minQty)}
                        className="text-left rounded-lg border border-teal-200 bg-white px-2.5 py-1.5 text-xs hover:bg-teal-50 cursor-pointer"
                      >
                        <div className="text-teal-700">{tier.minQty}+ units</div>
                        <div className="font-bold text-slate-900">{formatInr(tier.unitPriceInr)}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quantity & Add to Cart */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <label className="text-xs font-semibold text-slate-700">
                  Quantity
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={qty}
                    onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                    className="ml-2 w-20 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-semibold text-slate-900"
                  />
                </label>
                <div className="text-xs text-slate-500">
                  Line Total:{" "}
                  <strong className="text-slate-900">{formatInr(unitPrice * qty)}</strong> (incl. GST)
                </div>
              </div>

              {product.isConsumable && (
                <label className="flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-medium text-sky-900 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={subscribe}
                    onChange={(e) => setSubscribe(e.target.checked)}
                    className="rounded border-sky-300"
                  />
                  <RefreshCw className="h-3.5 w-3.5 text-sky-700" />
                  Schedule {product.reorderIntervalDays ?? 30}-day recurring consumable reorder reminder
                </label>
              )}

              <button
                type="button"
                onClick={() => addToCart(product.id, qty, subscribe)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-teal-800 cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" />
                Add {qty} {qty === 1 ? "Unit" : "Units"} to Cart
              </button>
            </div>
          </div>

          {/* Consumables Hook Box */}
          {product.isHookDevice && compatibleConsumables.length > 0 && (
            <div className="rounded-2xl border-2 border-sky-300 bg-sky-50/70 p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-700 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    <RefreshCw className="h-3 w-3" />
                    The Consumables Hook
                  </span>
                  <h2 className="mt-2 text-base font-bold text-slate-900">
                    Compatible Recurring Refills & Starter Bundle
                  </h2>
                  <p className="text-xs text-slate-600">
                    This device is priced at minimal margin. Pair it with certified high-margin consumables
                    re-ordered every 30–60 days.
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {compatibleConsumables.map((cons) => (
                  <div
                    key={cons.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-sky-200 bg-white p-3"
                  >
                    <div>
                      <Link
                        href={`/products/${cons.slug}`}
                        className="text-sm font-semibold text-slate-900 hover:text-teal-700"
                      >
                        {cons.name}
                      </Link>
                      <div className="text-xs text-slate-500">
                        CDSCO: <span className="font-mono">{cons.cdscoLicenseNumber}</span> •{" "}
                        {formatInr(cons.b2cPriceInr)} • {cons.reorderIntervalDays ?? 30}d cycle
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => addToCart(cons.id, 1, true)}
                      className="shrink-0 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                    >
                      + Add Refill
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleAddStarterBundle}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-sky-800 cursor-pointer"
              >
                <Package className="h-4 w-4" />
                Add Device + All Compatible Consumables (Starter Bundle)
              </button>
            </div>
          )}

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            Sold under Form MD-42 compliance with item-level CDSCO license traceability on your GST invoice.
          </div>
        </div>
      </div>
    </div>
  );
}

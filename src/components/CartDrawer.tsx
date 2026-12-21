"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, RefreshCw, ShieldCheck, Trash2, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { calculateInvoiceBreakdown, formatInr } from "@/lib/pricing";
import type { Product } from "@/types/catalog";

export function CartDrawer({ products }: { products: Product[] }) {
  const {
    buyerMode,
    cartItems,
    isCartOpen,
    setIsCartOpen,
    addToCart,
    updateQuantity,
    toggleSubscribeReorder,
    removeFromCart,
  } = useStore();

  if (!isCartOpen) return null;

  const productsById = new Map(products.map((p) => [p.id, p]));
  const breakdown = calculateInvoiceBreakdown(cartItems, productsById, buyerMode);

  // Suggest compatible consumables for any hook devices in cart not yet paired
  const cartIds = new Set(cartItems.map((c) => c.productId));
  const suggestedConsumables: Product[] = [];
  for (const item of cartItems) {
    const prod = productsById.get(item.productId);
    if (prod?.isHookDevice) {
      for (const cid of prod.compatibleConsumableIds) {
        const cons = productsById.get(cid);
        if (cons && !cartIds.has(cons.id) && !suggestedConsumables.some((s) => s.id === cons.id)) {
          suggestedConsumables.push(cons);
        }
      }
    }
  }

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Your Medical Cart</h2>
            <p className="text-xs text-slate-500">
              Pricing Mode:{" "}
              <span className="font-semibold text-teal-700">
                {buyerMode === "B2B" ? "B2B Clinic / Hospital Bulk Tiers" : "B2C Patient Retail"}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cartItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
              <p className="text-sm font-medium text-slate-700">Your cart is empty.</p>
              <p className="mt-1 text-xs text-slate-500">
                Browse Class A essentials, Class B diagnostics, or Orthopaedic supports.
              </p>
            </div>
          ) : (
            <>
              {cartItems.map((item) => {
                const product = productsById.get(item.productId);
                if (!product) return null;
                const line = breakdown.items.find((l) => l.productId === product.id);
                return (
                  <div
                    key={product.id}
                    className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                          <ShieldCheck className="h-3 w-3" />
                          {product.cdscoLicenseNumber}
                        </span>
                        <h3 className="text-sm font-semibold text-slate-900">{product.name}</h3>
                        <p className="text-xs text-slate-500">
                          HSN {product.hsnCode} • GST {product.gstRatePercent}% •{" "}
                          {product.sourcingModel === "JIT_DISTRIBUTOR"
                            ? `JIT (${product.leadTimeDays}d dispatch)`
                            : "In-Stock Small Batch"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-1.5 py-1">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, item.quantity - 1)}
                          className="rounded p-1 text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-6 text-center text-sm font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, item.quantity + 1)}
                          className="rounded p-1 text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <div className="text-sm font-bold text-slate-900">
                          {formatInr(line?.lineTotalInr ?? 0)}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          incl. {formatInr(line?.gstAmount ?? 0)} GST
                        </div>
                      </div>
                    </div>

                    {product.isConsumable && (
                      <label className="flex items-center gap-2 rounded-lg bg-sky-50 px-2.5 py-1.5 text-xs text-sky-900 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.subscribeReorder}
                          onChange={() => toggleSubscribeReorder(product.id)}
                          className="rounded border-sky-300 text-sky-600"
                        />
                        <RefreshCw className="h-3.5 w-3.5 text-sky-600 shrink-0" />
                        <span>
                          Enable {product.reorderIntervalDays ?? 30}-day repeat consumable reminder
                        </span>
                      </label>
                    )}
                  </div>
                );
              })}

              {/* Consumables Hook Upsell inside Cart */}
              {suggestedConsumables.length > 0 && (
                <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3.5 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wide text-sky-900">
                    Complete Your Device Setup (Compatible Consumables)
                  </div>
                  <p className="text-xs text-sky-800">
                    Add high-precision compatible refills so patients or clinics never run out:
                  </p>
                  <div className="space-y-2">
                    {suggestedConsumables.map((cons) => (
                      <div
                        key={cons.id}
                        className="flex items-center justify-between rounded-lg bg-white p-2.5 border border-sky-100"
                      >
                        <div className="min-w-0 pr-2">
                          <div className="truncate text-xs font-semibold text-slate-900">
                            {cons.name}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {formatInr(cons.b2cPriceInr)} • {cons.reorderIntervalDays ?? 30}d cycle
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => addToCart(cons.id, 1, true)}
                          className="shrink-0 rounded-md bg-sky-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-sky-800 cursor-pointer"
                        >
                          + Add
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50 p-5 space-y-3">
            <div className="space-y-1 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Taxable Subtotal (Excl. GST)</span>
                <span>{formatInr(breakdown.subtotalExclGstInr)}</span>
              </div>
              <div className="flex justify-between">
                <span>CGST + SGST</span>
                <span>{formatInr(breakdown.totalGstInr)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                <span>Grand Total</span>
                <span>{formatInr(breakdown.grandTotalInr)}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              onClick={() => setIsCartOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800"
            >
              Proceed to GST & MD-42 Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

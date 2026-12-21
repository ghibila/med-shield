"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  FileText,
  Printer,
  ShieldCheck,
} from "lucide-react";
import { COMPLIANCE_CONFIG } from "@/config/compliance";
import { useStore } from "@/context/StoreContext";
import { isValidGstin } from "@/lib/compliance";
import { calculateInvoiceBreakdown, formatInr } from "@/lib/pricing";
import type { OrderRecord, Product } from "@/types/catalog";

export function CheckoutClient({ products }: { products: Product[] }) {
  const { currentUser, buyerMode, setBuyerMode, cartItems, clearCart } = useStore();
  const [customerName, setCustomerName] = useState(currentUser?.fullName || "");
  const [organizationName, setOrganizationName] = useState(currentUser?.organizationName || "");
  const [buyerGstin, setBuyerGstin] = useState(currentUser?.gstin || "");
  const [phone, setPhone] = useState(currentUser?.phone || "");
  const [email, setEmail] = useState(currentUser?.email || "");
  const [shippingAddress, setShippingAddress] = useState(currentUser?.defaultAddress || "");
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "CARD_NETBANKING" | "B2B_NEFT_PO">(
    buyerMode === "B2B" ? "B2B_NEFT_PO" : "UPI"
  );
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [placedOrder, setPlacedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (!currentUser) return;
    setCustomerName((prev) => prev || currentUser.fullName);
    setOrganizationName((prev) => prev || currentUser.organizationName || "");
    setBuyerGstin((prev) => prev || currentUser.gstin || "");
    setPhone((prev) => prev || currentUser.phone);
    setEmail((prev) => prev || currentUser.email);
    setShippingAddress((prev) => prev || currentUser.defaultAddress || "");
  }, [currentUser]);

  const productsById = new Map(products.map((p) => [p.id, p]));
  const breakdown = calculateInvoiceBreakdown(cartItems, productsById, buyerMode);

  const gstinTrimmed = buyerGstin.trim().toUpperCase();
  const gstinLooksValid = !gstinTrimmed || isValidGstin(gstinTrimmed);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors([]);
    setSubmitting(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyerMode,
          customerName,
          organizationName: buyerMode === "B2B" ? organizationName : undefined,
          buyerGstin: buyerMode === "B2B" && gstinTrimmed ? gstinTrimmed : undefined,
          phone,
          email,
          shippingAddress,
          paymentMethod,
          items: cartItems,
        }),
      });

      const data = (await response.json()) as {
        order?: OrderRecord;
        details?: string[];
        error?: string;
      };

      if (!response.ok || !data.order) {
        setErrors(data.details ?? [data.error ?? "Unable to place order."]);
        return;
      }

      setPlacedOrder(data.order);
      clearCart();
    } catch {
      setErrors(["Network error while submitting order."]);
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
        <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-6 w-6 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <h1 className="text-lg font-bold text-emerald-950">
                Order Confirmed — {placedOrder.orderId}
              </h1>
              <p className="text-xs text-emerald-800">
                Saved to order ledger with Form MD-42 & CDSCO item-level license traceability.
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              Print GST Invoice
            </button>
            <Link
              href="/"
              className="inline-flex items-center rounded-lg border border-emerald-300 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
            >
              Continue Shopping
            </Link>
          </div>
        </div>

        {/* Printable GST + MD-42 Tax Invoice */}
        <section className="rounded-2xl border border-slate-300 bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-teal-700">
                Tax Invoice ({placedOrder.buyerMode})
              </div>
              <h2 className="text-xl font-bold text-slate-900">{COMPLIANCE_CONFIG.legalEntityName}</h2>
              <p className="text-xs text-slate-600">{COMPLIANCE_CONFIG.registeredAddress}</p>
              <div className="mt-2 space-y-0.5 font-mono text-xs text-slate-800">
                <div>Seller GSTIN: {placedOrder.sellerGstin}</div>
                <div>Form MD-42 Reg: {placedOrder.sellerFormMd42}</div>
              </div>
            </div>
            <div className="text-left sm:text-right text-xs space-y-1">
              <div className="font-bold text-slate-900 text-sm">Invoice #{placedOrder.orderId}</div>
              <div className="text-slate-500">
                Date: {new Date(placedOrder.createdAt).toLocaleString("en-IN")}
              </div>
              <div className="inline-block rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-800">
                {placedOrder.paymentMethod} • {placedOrder.paymentStatus}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 text-xs">
            <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200">
              <div className="font-bold text-slate-700 uppercase tracking-wide text-[10px]">
                Billed To
              </div>
              <div className="mt-1 font-semibold text-slate-900">
                {placedOrder.organizationName || placedOrder.customerName}
              </div>
              {placedOrder.organizationName && (
                <div className="text-slate-600">Attn: {placedOrder.customerName}</div>
              )}
              {placedOrder.buyerGstin && (
                <div className="mt-1 font-mono font-semibold text-teal-800">
                  Buyer GSTIN: {placedOrder.buyerGstin}
                </div>
              )}
              <div className="mt-1 text-slate-600">
                {placedOrder.phone} • {placedOrder.email}
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200">
              <div className="font-bold text-slate-700 uppercase tracking-wide text-[10px]">
                Shipping Destination
              </div>
              <p className="mt-1 text-slate-700 whitespace-pre-line">{placedOrder.shippingAddress}</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-y border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="py-2.5 px-2">Device / SKU</th>
                  <th className="py-2.5 px-2">CDSCO License</th>
                  <th className="py-2.5 px-2">HSN</th>
                  <th className="py-2.5 px-2 text-right">Qty</th>
                  <th className="py-2.5 px-2 text-right">Taxable</th>
                  <th className="py-2.5 px-2 text-right">GST</th>
                  <th className="py-2.5 px-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {placedOrder.items.map((item) => (
                  <tr key={item.productId}>
                    <td className="py-2.5 px-2">
                      <div className="font-semibold text-slate-900">{item.name}</div>
                      <div className="text-[11px] text-slate-500">
                        {item.sku} • {item.riskClass}
                        {item.subscribeReorder ? " • Auto-Reorder Enabled" : ""}
                      </div>
                    </td>
                    <td className="py-2.5 px-2 font-mono text-[11px] text-emerald-800">
                      {item.cdscoLicenseNumber}
                    </td>
                    <td className="py-2.5 px-2 font-mono">{item.hsnCode}</td>
                    <td className="py-2.5 px-2 text-right font-semibold">{item.quantity}</td>
                    <td className="py-2.5 px-2 text-right">
                      {formatInr(item.unitPriceExclGst * item.quantity)}
                    </td>
                    <td className="py-2.5 px-2 text-right">
                      {formatInr(item.gstAmount)} ({item.gstRatePercent}%)
                    </td>
                    <td className="py-2.5 px-2 text-right font-bold text-slate-900">
                      {formatInr(item.lineTotalInr)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end border-t border-slate-200 pt-4">
            <div className="w-full max-w-xs space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal (Excl. GST)</span>
                <span>{formatInr(placedOrder.subtotalExclGstInr)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>CGST</span>
                <span>{formatInr(placedOrder.cgstInr)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>SGST</span>
                <span>{formatInr(placedOrder.sgstInr)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                <span>Grand Total (INR)</span>
                <span>{formatInr(placedOrder.grandTotalInr)}</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">GST & MD-42 Compliant Checkout</h1>
          <p className="text-sm text-slate-600">
            Supports B2C patient orders and B2B clinic/hospital purchases with GSTIN input tax credit.
          </p>
          {!currentUser && (
            <p className="mt-1 text-xs text-teal-800">
              Have an account?{" "}
              <Link href="/login?next=/checkout" className="font-bold underline">
                Sign in (B2C Retail / B2B Enterprise)
              </Link>{" "}
              to auto-fill GSTIN &amp; track orders.
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setBuyerMode("B2C")}
            className={`rounded-lg px-3 py-1.5 cursor-pointer ${
              buyerMode === "B2C" ? "bg-slate-900 text-white" : "text-slate-600"
            }`}
          >
            Patient (B2C)
          </button>
          <button
            type="button"
            onClick={() => setBuyerMode("B2B")}
            className={`rounded-lg px-3 py-1.5 cursor-pointer ${
              buyerMode === "B2B" ? "bg-teal-700 text-white" : "text-slate-600"
            }`}
          >
            Clinic / Hospital (B2B)
          </button>
        </div>
      </div>

      {cartItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center space-y-3">
          <FileText className="mx-auto h-10 w-10 text-slate-400" />
          <p className="text-base font-semibold text-slate-800">Your cart is currently empty.</p>
          <Link
            href="/"
            className="inline-flex items-center rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Browse Verified Medical Devices
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-5">
          {/* Checkout Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-3 rounded-2xl border border-slate-200 bg-white p-6 space-y-5"
          >
            {errors.length > 0 && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800 space-y-1">
                <div className="flex items-center gap-1.5 font-bold">
                  <AlertCircle className="h-4 w-4" />
                  Please fix the following before placing the order:
                </div>
                <ul className="list-disc pl-5">
                  {errors.map((err) => (
                    <li key={err}>{err}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  {buyerMode === "B2B" ? "Procurement Contact Name *" : "Full Name *"}
                </label>
                <input
                  required
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Dr. Aarav Sharma"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              {buyerMode === "B2B" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Clinic / Hospital / Pharmacy Name *
                    </label>
                    <input
                      required
                      type="text"
                      value={organizationName}
                      onChange={(e) => setOrganizationName(e.target.value)}
                      placeholder="e.g. City Care Orthopaedic Clinic"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Buyer GSTIN (Optional for Tax Credit)
                    </label>
                    <input
                      type="text"
                      value={buyerGstin}
                      onChange={(e) => setBuyerGstin(e.target.value.toUpperCase())}
                      placeholder="27AABCU9603R1ZM"
                      className={`mt-1 w-full rounded-lg border px-3 py-2 font-mono text-sm ${
                        gstinLooksValid ? "border-slate-300" : "border-rose-500 bg-rose-50"
                      }`}
                    />
                    {!gstinLooksValid && (
                      <p className="mt-1 text-[11px] text-rose-600">
                        Enter a valid 15-character Indian GSTIN.
                      </p>
                    )}
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700">Phone Number *</label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Email Address *</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="billing@clinic.in"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Delivery Address *
                </label>
                <textarea
                  required
                  rows={3}
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Building, Street, City, State, PIN Code"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <CreditCard className="h-4 w-4 text-teal-700" />
                Payment Rail (Corporate Bank + Gateway Simulation)
              </div>
              <div className="grid gap-2 sm:grid-cols-3 text-xs">
                {(
                  [
                    { id: "UPI", label: "UPI / QR Instant" },
                    { id: "CARD_NETBANKING", label: "Cards / NetBanking" },
                    { id: "B2B_NEFT_PO", label: "B2B NEFT / PO" },
                  ] as const
                ).map((method) => (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setPaymentMethod(method.id)}
                    className={`rounded-xl border px-3 py-2.5 font-semibold transition cursor-pointer ${
                      paymentMethod === method.id
                        ? "border-teal-700 bg-teal-50 text-teal-900"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {method.label}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-500">
                Gateway Status: {COMPLIANCE_CONFIG.corporateBankAccountStatus}. Orders generate a live
                tax invoice immediately in sandbox mode.
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting || !gstinLooksValid}
              className="w-full rounded-xl bg-teal-700 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-teal-800 disabled:opacity-50 cursor-pointer"
            >
              {submitting
                ? "Generating Compliant Tax Invoice..."
                : `Confirm Order (${formatInr(breakdown.grandTotalInr)})`}
            </button>
          </form>

          {/* Order Summary Sidebar */}
          <aside className="lg:col-span-2 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
              <h2 className="text-base font-bold text-slate-900">Invoice Preview</h2>
              <div className="space-y-3 divide-y divide-slate-100">
                {breakdown.items.map((item) => (
                  <div key={item.productId} className="pt-3 first:pt-0 flex justify-between gap-2 text-xs">
                    <div>
                      <div className="font-semibold text-slate-900">
                        {item.name} × {item.quantity}
                      </div>
                      <div className="text-[11px] font-mono text-emerald-700">
                        CDSCO: {item.cdscoLicenseNumber}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        HSN {item.hsnCode} • {item.gstRatePercent}% GST
                      </div>
                    </div>
                    <div className="font-bold text-slate-900 shrink-0">
                      {formatInr(item.lineTotalInr)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-200 pt-3 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Taxable Subtotal</span>
                  <span>{formatInr(breakdown.subtotalExclGstInr)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>CGST ({formatInr(breakdown.cgstInr)}) + SGST ({formatInr(breakdown.sgstInr)})</span>
                  <span>{formatInr(breakdown.totalGstInr)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                  <span>Total Payable</span>
                  <span>{formatInr(breakdown.grandTotalInr)}</span>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-3 text-[11px] text-slate-600 flex items-start gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>
                  Seller Form MD-42 ({COMPLIANCE_CONFIG.formMd42Number}) and GSTIN (
                  {COMPLIANCE_CONFIG.gstin}) are embedded on the generated invoice.
                </span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

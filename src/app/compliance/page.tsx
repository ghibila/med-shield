import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  FileCheck2,
  Landmark,
  ShieldCheck,
} from "lucide-react";
import { COMPLIANCE_CONFIG } from "@/config/compliance";
import { auditProductCompliance } from "@/lib/compliance";
import { getAllProducts } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function CompliancePage() {
  const products = await getAllProducts();
  const audited = products.map((product) => ({
    product,
    audit: auditProductCompliance(product),
  }));

  const checklist = [
    {
      title: "Display of Form MD-42 / State Wholesale Drug License",
      status: COMPLIANCE_CONFIG.isPlaceholderConfig ? "Placeholder Configured" : "Active",
      done: !COMPLIANCE_CONFIG.isPlaceholderConfig,
      detail: `Displayed in global site footer, top bar, checkout invoices, and this About Us / Compliance page (${COMPLIANCE_CONFIG.formMd42Number}).`,
    },
    {
      title: "Strict Sourcing from CDSCO-Registered Manufacturers / Licensed Importers",
      status: `${audited.filter((a) => a.audit.compliant).length}/${audited.length} SKUs Verified`,
      done: audited.every((a) => a.audit.compliant),
      detail: "Catalog API blocks any product missing verified source confirmation or valid CDSCO license number.",
    },
    {
      title: "Packaging & Product Description CDSCO License Visibility",
      status: "Enforced on All Listings",
      done: true,
      detail: "Every product card, detail page, and generated tax invoice surfaces the manufacturer CDSCO license and packaging lot verification notes.",
    },
    {
      title: "Business Entity, GSTIN & Corporate Bank / Payment Gateway Readiness",
      status: `${COMPLIANCE_CONFIG.entityType} • GSTIN ${COMPLIANCE_CONFIG.gstin}`,
      done: true,
      detail: `${COMPLIANCE_CONFIG.corporateBankAccountStatus}. Supports B2C UPI/Cards and B2B GST Input Tax Credit invoicing.`,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200">
          <ShieldCheck className="h-4 w-4" />
          About Us & Regulatory Compliance Disclosure
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          {COMPLIANCE_CONFIG.legalEntityName}
        </h1>
        <p className="max-w-3xl text-sm text-slate-600 leading-relaxed">
          {COMPLIANCE_CONFIG.brandName} operates as a compliant medical devices and orthopaedic support
          e-commerce portal under the Medical Devices Rules, 2017 (CDSCO). We strictly prohibit
          unbranded or unregistered electronic medical device imports.
        </p>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 pt-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
            <div className="text-slate-500">Form MD-42 Registration</div>
            <div className="mt-1 font-mono font-bold text-slate-900 break-all">
              {COMPLIANCE_CONFIG.formMd42Number}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
            <div className="text-slate-500">State Wholesale Ref</div>
            <div className="mt-1 font-mono font-bold text-slate-900 break-all">
              {COMPLIANCE_CONFIG.stateWholesaleDrugLicense}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
            <div className="text-slate-500">Seller GSTIN</div>
            <div className="mt-1 font-mono font-bold text-slate-900">{COMPLIANCE_CONFIG.gstin}</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
            <div className="text-slate-500">Entity & Banking</div>
            <div className="mt-1 font-semibold text-slate-900">
              {COMPLIANCE_CONFIG.entityType} • Gateway Ready Config
            </div>
          </div>
        </div>
      </section>

      {/* 4-Point Legal & Compliance Checklist */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <FileCheck2 className="h-5 w-5 text-teal-700" />
          E-Commerce Legal & Compliance Checklist
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {checklist.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900">{item.title}</h2>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold shrink-0 ${
                    item.done
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {item.done ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5" />
                  )}
                  {item.status}
                </span>
              </div>
              <p className="text-xs text-slate-600">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Live Catalog CDSCO Audit Register */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <Landmark className="h-5 w-5 text-sky-700" />
            Live CDSCO SKU Verification Register
          </div>
          <Link
            href="/admin"
            className="text-xs font-semibold text-teal-700 hover:text-teal-800 underline"
          >
            Add / Audit SKUs in Ops Admin →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-y border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="py-2.5 px-3">SKU</th>
                <th className="py-2.5 px-3">Device Name</th>
                <th className="py-2.5 px-3">Risk Class</th>
                <th className="py-2.5 px-3">Manufacturer / Importer</th>
                <th className="py-2.5 px-3">CDSCO License</th>
                <th className="py-2.5 px-3">HSN / GST</th>
                <th className="py-2.5 px-3">Audit Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {audited.map(({ product, audit }) => (
                <tr key={product.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-mono text-slate-600">{product.sku}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900">
                    <Link href={`/products/${product.slug}`} className="hover:text-teal-700">
                      {product.name}
                    </Link>
                  </td>
                  <td className="py-2.5 px-3">{product.riskClass}</td>
                  <td className="py-2.5 px-3 text-slate-600">
                    {product.manufacturerName}
                    {product.importerName ? ` (Imp: ${product.importerName})` : ""}
                  </td>
                  <td className="py-2.5 px-3 font-mono font-semibold text-emerald-800">
                    {product.cdscoLicenseNumber}
                  </td>
                  <td className="py-2.5 px-3 font-mono">
                    {product.hsnCode} ({product.gstRatePercent}%)
                  </td>
                  <td className="py-2.5 px-3">
                    {audit.compliant ? (
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800">
                        <CheckCircle2 className="h-3 w-3" />
                        Compliant
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded bg-rose-100 px-2 py-0.5 font-semibold text-rose-800">
                        Blocked
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

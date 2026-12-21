import Link from "next/link";
import { AlertTriangle, FileCheck2, Landmark, ShieldCheck } from "lucide-react";
import { COMPLIANCE_CONFIG } from "@/config/compliance";

export function Footer() {
  return (
    <footer className="no-print mt-16 border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12">
        {COMPLIANCE_CONFIG.isPlaceholderConfig && (
          <div className="mb-8 flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
            <div>
              <strong>Regulatory Configuration Notice:</strong> License numbers and GSTIN below are currently
              configured as placeholders in{" "}
              <code className="rounded bg-slate-900 px-1.5 py-0.5 text-amber-100">
                src/config/compliance.ts
              </code>
              . Replace them with your issued Form MD-42 / State Wholesale Drug License and live GSTIN before
              activating payment gateways or commercial sales.
            </div>
          </div>
        )}

        <div className="grid gap-8 md:grid-cols-3">
          {/* Mandatory License Disclosure */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-white font-semibold">
              <FileCheck2 className="h-4 w-4 text-emerald-400" />
              Regulatory & Form MD-42 Disclosure
            </div>
            <dl className="space-y-1.5 text-xs leading-relaxed">
              <div>
                <dt className="text-slate-400">Legal Entity ({COMPLIANCE_CONFIG.entityType}):</dt>
                <dd className="font-medium text-white">{COMPLIANCE_CONFIG.legalEntityName}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Form MD-42 Registration Number:</dt>
                <dd className="font-mono text-emerald-300">{COMPLIANCE_CONFIG.formMd42Number}</dd>
              </div>
              <div>
                <dt className="text-slate-400">State Wholesale Drug License Ref:</dt>
                <dd className="font-mono text-slate-200">{COMPLIANCE_CONFIG.stateWholesaleDrugLicense}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Licensing Authority:</dt>
                <dd>{COMPLIANCE_CONFIG.licensingAuthority}</dd>
              </div>
            </dl>
          </div>

          {/* Standard E-Commerce & GST Compliance */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-white font-semibold">
              <Landmark className="h-4 w-4 text-sky-400" />
              E-Commerce & GST Readiness
            </div>
            <dl className="space-y-1.5 text-xs leading-relaxed">
              <div>
                <dt className="text-slate-400">Seller GSTIN:</dt>
                <dd className="font-mono text-white">{COMPLIANCE_CONFIG.gstin}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Corporate Bank & Payment Gateway:</dt>
                <dd>{COMPLIANCE_CONFIG.corporateBankAccountStatus}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Registered Office:</dt>
                <dd>{COMPLIANCE_CONFIG.registeredAddress}</dd>
              </div>
              <div>
                <dt className="text-slate-400">Compliance Desk:</dt>
                <dd>
                  {COMPLIANCE_CONFIG.complianceEmail} • {COMPLIANCE_CONFIG.supportPhone}
                </dd>
              </div>
            </dl>
          </div>

          {/* Portal Links & Sourcing Pledge */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-white font-semibold">
              <ShieldCheck className="h-4 w-4 text-teal-400" />
              Strict Sourcing & Safety Policy
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Every Class A, Class B, and Orthopaedic product listed on {COMPLIANCE_CONFIG.brandName} is
              sourced exclusively from CDSCO-registered manufacturers or licensed importers. Packaging
              images and product specs display the manufacturer&apos;s CDSCO registration number.
            </p>
            <div className="flex flex-wrap gap-3 pt-1 text-xs font-medium">
              <Link href="/compliance" className="text-teal-300 hover:text-teal-200 underline">
                About Us & Compliance Checklist
              </Link>
              <Link href="/admin" className="text-slate-300 hover:text-white underline">
                JIT Sourcing & Admin Portal
              </Link>
              <Link href="/checkout" className="text-slate-300 hover:text-white underline">
                B2B / B2C GST Checkout
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>© {new Date().getFullYear()} {COMPLIANCE_CONFIG.brandName}. Informational & E-Commerce Starter Platform.</span>
          <span>Medical Devices Rules, 2017 • CDSCO Verified Sourcing Architecture</span>
        </div>
      </div>
    </footer>
  );
}

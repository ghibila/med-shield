import { promises as fs } from "node:fs";
import path from "node:path";
import { COMPLIANCE_CONFIG, RISK_TIER_METADATA } from "../src/config/compliance";
import { INITIAL_CATALOG } from "../src/data/catalog";
import { auditProductCompliance } from "../src/lib/compliance";
import { formatInr, getGrossMarginPercent } from "../src/lib/pricing";
import type { RiskClass } from "../src/types/catalog";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function main() {
  const projectRoot = path.resolve(import.meta.dirname, "..");
  const docsDir = path.join(projectRoot, "docs");
  await fs.mkdir(docsDir, { recursive: true });

  const tiers: RiskClass[] = ["Class A", "Class B", "Orthopaedic Support"];
  const totalInventoryCapital = INITIAL_CATALOG.reduce(
    (sum, p) => sum + p.estimatedCostInr * p.onHandUnits,
    0
  );
  const jitCount = INITIAL_CATALOG.filter((p) => p.sourcingModel === "JIT_DISTRIBUTOR").length;
  const hookCount = INITIAL_CATALOG.filter((p) => p.isHookDevice).length;
  const consumableCount = INITIAL_CATALOG.filter((p) => p.isConsumable).length;
  const compliantCount = INITIAL_CATALOG.filter((p) => auditProductCompliance(p).compliant).length;

  const catalogSections = tiers
    .map((tier) => {
      const meta = RISK_TIER_METADATA[tier];
      const items = INITIAL_CATALOG.filter((p) => p.riskClass === tier);
      const rows = items
        .map((p) => {
          const margin = getGrossMarginPercent(p.b2cPriceInr, p.estimatedCostInr);
          const lowestB2b = p.b2bTiers.length > 0 ? p.b2bTiers[p.b2bTiers.length - 1] : null;
          const strategyLabel = p.isHookDevice
            ? "Hook Device"
            : p.isConsumable
            ? `Refill (${p.reorderIntervalDays ?? 30}d)`
            : p.sourcingModel === "JIT_DISTRIBUTOR"
            ? "JIT Zero/Low"
            : "Small Batch";
          return `
            <tr>
              <td class="mono">${escapeHtml(p.sku)}</td>
              <td>
                <strong>${escapeHtml(p.name)}</strong><br/>
                <span class="muted">${escapeHtml(p.manufacturerName)}</span>
              </td>
              <td class="mono">${escapeHtml(p.cdscoLicenseNumber)}</td>
              <td class="mono">${escapeHtml(p.hsnCode)}<br/><span class="muted">${p.gstRatePercent}% GST</span></td>
              <td>${escapeHtml(strategyLabel)}<br/><span class="muted">Stock: ${p.onHandUnits}</span></td>
              <td class="num">${escapeHtml(formatInr(p.b2cPriceInr))}</td>
              <td class="num">${lowestB2b ? `${escapeHtml(formatInr(lowestB2b.unitPriceInr))}<br/><span class="muted">(${lowestB2b.minQty}+ qty)</span>` : "—"}</td>
              <td class="num"><strong>${margin}%</strong></td>
            </tr>
          `;
        })
        .join("\n");

      return `
        <div class="tier-block">
          <div class="tier-header">
            <h3>${escapeHtml(meta.label)} (${items.length} SKUs)</h3>
            <p>${escapeHtml(meta.summary)} — <em>${escapeHtml(meta.regulatoryNote)}</em></p>
          </div>
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Device &amp; Manufacturer</th>
                <th>CDSCO License</th>
                <th>HSN / GST</th>
                <th>Ops Model</th>
                <th class="num">B2C</th>
                <th class="num">Best B2B</th>
                <th class="num">Margin</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>
        </div>
      `;
    })
    .join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(COMPLIANCE_CONFIG.brandName)} — Website &amp; Architecture Documentation</title>
  <style>
    @page {
      size: A4;
      margin: 16mm 14mm 16mm 14mm;
    }
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #0f172a;
      font-size: 10.5px;
      line-height: 1.45;
      margin: 0;
    }
    .cover-banner {
      background: linear-gradient(135deg, #0f172a 0%, #134e4a 100%);
      color: #ffffff;
      padding: 22px 24px;
      border-radius: 10px;
      margin-bottom: 16px;
    }
    .cover-tag {
      display: inline-block;
      background: rgba(16, 185, 129, 0.2);
      border: 1px solid rgba(52, 211, 153, 0.45);
      color: #a7f3d0;
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    h1 {
      font-size: 22px;
      margin: 8px 0 6px 0;
      letter-spacing: -0.02em;
    }
    .subtitle {
      color: #cbd5e1;
      font-size: 11.5px;
      margin: 0;
    }
    .meta-strip {
      display: flex;
      gap: 16px;
      flex-wrap: wrap;
      margin-top: 12px;
      padding-top: 10px;
      border-top: 1px solid rgba(255,255,255,0.16);
      font-size: 9.5px;
      color: #e2e8f0;
    }
    h2 {
      font-size: 13.5px;
      color: #0f172a;
      border-bottom: 2px solid #0d9488;
      padding-bottom: 4px;
      margin: 16px 0 8px 0;
    }
    h3 {
      font-size: 11.5px;
      margin: 0 0 3px 0;
      color: #0f172a;
    }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
      margin-bottom: 14px;
    }
    .kpi {
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 9px 10px;
      background: #f8fafc;
    }
    .kpi-label {
      font-size: 8.5px;
      color: #475569;
      text-transform: uppercase;
      font-weight: 600;
    }
    .kpi-val {
      font-size: 14px;
      font-weight: 700;
      color: #0f172a;
      margin-top: 3px;
    }
    .two-col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-bottom: 12px;
    }
    .card {
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 10px 12px;
      background: #ffffff;
    }
    .card ul {
      margin: 5px 0 0 0;
      padding-left: 16px;
    }
    .card li { margin-bottom: 3px; }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 6px;
      margin-bottom: 12px;
      font-size: 9px;
    }
    th, td {
      border: 1px solid #cbd5e1;
      padding: 5px 6px;
      vertical-align: top;
      text-align: left;
    }
    th {
      background: #f1f5f9;
      color: #334155;
      font-weight: 700;
    }
    .num { text-align: right; white-space: nowrap; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 8.5px; }
    .muted { color: #64748b; font-size: 8.5px; }
    .tier-block { page-break-inside: avoid; margin-bottom: 12px; }
    .tier-header p { margin: 0 0 4px 0; color: #475569; font-size: 9.5px; }
    .notice {
      background: #fffbeb;
      border: 1px solid #f59e0b;
      border-radius: 8px;
      padding: 9px 12px;
      color: #78350f;
      font-size: 9.5px;
      margin-bottom: 12px;
    }
    .page-break { page-break-before: always; }
    .footer-note {
      margin-top: 14px;
      padding-top: 8px;
      border-top: 1px solid #cbd5e1;
      font-size: 8.5px;
      color: #64748b;
      display: flex;
      justify-content: space-between;
    }
  </style>
</head>
<body>
  <section class="cover-banner">
    <span class="cover-tag">Website &amp; Compliance Documentation</span>
    <h1>${escapeHtml(COMPLIANCE_CONFIG.brandName)}</h1>
    <p class="subtitle">${escapeHtml(COMPLIANCE_CONFIG.tagline)}</p>
    <div class="meta-strip">
      <span><strong>Entity:</strong> ${escapeHtml(COMPLIANCE_CONFIG.legalEntityName)}</span>
      <span><strong>Form MD-42:</strong> ${escapeHtml(COMPLIANCE_CONFIG.formMd42Number)}</span>
      <span><strong>GSTIN:</strong> ${escapeHtml(COMPLIANCE_CONFIG.gstin)}</span>
      <span><strong>Stack:</strong> Next.js 15 • React 19 • TypeScript • Tailwind CSS v4</span>
    </div>
  </section>

  <section class="kpi-grid">
    <div class="kpi">
      <div class="kpi-label">Verified Catalog</div>
      <div class="kpi-val">${compliantCount} / ${INITIAL_CATALOG.length} SKUs</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">JIT Distributor SKUs</div>
      <div class="kpi-val">${jitCount} SKUs</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">On-Hand Stock Capital</div>
      <div class="kpi-val">${escapeHtml(formatInr(totalInventoryCapital))}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Consumables Hook</div>
      <div class="kpi-val">${hookCount} Hooks • ${consumableCount} Refills</div>
    </div>
  </section>

  <div class="notice">
    <strong>Pre-Launch Regulatory Reminder:</strong> Fields in <code>src/config/compliance.ts</code> currently use placeholder values for Form MD-42, State Wholesale Drug License, legal entity name, and GSTIN. Replace them with official issued credentials before enabling live payment gateways.
  </div>

  <h2>1. Platform Architecture &amp; Routes</h2>
  <table>
    <thead>
      <tr>
        <th>Route / Endpoint</th>
        <th>Role</th>
        <th>Implemented Capabilities</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="mono">/</td>
        <td><strong>Hybrid B2C + B2B Storefront</strong></td>
        <td>Patient (B2C) vs. Clinic/Hospital (B2B) pricing toggle, Risk Tier cards, search by name/SKU/CDSCO license, operational filters (JIT, Hook Devices, Repeat Consumables), and slide-over Cart Drawer.</td>
      </tr>
      <tr>
        <td class="mono">/products/[slug]</td>
        <td><strong>Device Verification &amp; Bundle Page</strong></td>
        <td>Displays CDSCO registration number, manufacturer/importer details, packaging lot verification notes, HSN/GST slab, B2B volume slabs, and 1-click Consumables Starter Bundle.</td>
      </tr>
      <tr>
        <td class="mono">/checkout</td>
        <td><strong>GST &amp; MD-42 Tax Invoice Checkout</strong></td>
        <td>Validates 15-char Indian B2B GSTIN, splits CGST/SGST by HSN slab, persists orders via <code>POST /api/orders</code> to <code>data/orders.json</code>, and generates a printable Tax Invoice with Form MD-42 &amp; item-level CDSCO licenses.</td>
      </tr>
      <tr>
        <td class="mono">/compliance</td>
        <td><strong>About Us &amp; Regulatory Audit</strong></td>
        <td>Presents Form MD-42, State Wholesale Drug License, entity/GSTIN/banking status, 4-point compliance checklist, and live automated audit register across all SKUs.</td>
      </tr>
      <tr>
        <td class="mono">/admin</td>
        <td><strong>Ops, JIT &amp; Onboarding Portal</strong></td>
        <td>Tracks on-hand inventory capital, JIT distributor counts, Orthopaedic margins, order ledger, and enforces strict CDSCO onboarding validation on new listings.</td>
      </tr>
      <tr>
        <td class="mono">/api/products<br/>/api/orders<br/>/api/compliance</td>
        <td><strong>REST API Endpoints</strong></td>
        <td>JSON catalog listing &amp; CDSCO-gated creation (<code>POST /api/products</code>), order creation &amp; GST invoice generation (<code>POST /api/orders</code>), and live compliance audit summary (<code>GET /api/compliance</code>).</td>
      </tr>
    </tbody>
  </table>

  <div class="two-col">
    <div class="card">
      <h3>2. Regulatory &amp; Compliance Controls</h3>
      <ul>
        <li><strong>Prominent License Disclosure:</strong> Form MD-42 &amp; GSTIN rendered in top ticker, global footer, <code>/compliance</code>, and printed invoices.</li>
        <li><strong>Strict Sourcing Guardrail:</strong> <code>auditProductCompliance()</code> rejects unverified sources, missing OEMs, invalid CDSCO licenses, or missing HSN codes.</li>
        <li><strong>Packaging Traceability:</strong> Each listing records packaging label audit notes and lot/serial format.</li>
      </ul>
    </div>
    <div class="card">
      <h3>3. Cost &amp; Revenue Model</h3>
      <ul>
        <li><strong>JIT Low-Inventory Fulfillment:</strong> High-ticket or bulky devices (e.g., manual wheelchairs, BP monitors) run at 0–6 on-hand units via Medikabazaar/OEM dispatch.</li>
        <li><strong>The Consumables Hook:</strong> Glucometers &amp; nebulizers are paired with high-margin 30–60 day repeat refills (test strips, lancets, masks).</li>
        <li><strong>Orthopaedic Sweet Spot:</strong> Braces, collars, lumbar belts, and compression stockings average 54–59% margin with zero electronic defects.</li>
      </ul>
    </div>
  </div>

  <div class="page-break"></div>

  <h2>4. Complete Verified Catalog (${INITIAL_CATALOG.length} SKUs)</h2>
  ${catalogSections}

  <h2>5. Developer Setup &amp; Verification Commands</h2>
  <div class="card">
    <p style="margin:0 0 6px 0;"><strong>Project Path:</strong> <span class="mono">${escapeHtml(projectRoot)}</span></p>
    <ul>
      <li><span class="mono">npm install</span> — Install Next.js 15, React 19, Tailwind CSS v4, Lucide icons, and <code>tsx</code>.</li>
      <li><span class="mono">npm test</span> — Runs 6 automated compliance, GSTIN, B2B pricing, GST invoice, and hook-linkage tests in <code>tests/compliance-and-pricing.test.ts</code>.</li>
      <li><span class="mono">npm run build</span> — Verifies TypeScript types, linting, and production bundle.</li>
      <li><span class="mono">npm run start</span> — Serves the production application on <code>http://localhost:3000</code>.</li>
    </ul>
  </div>

  <div class="footer-note">
    <span>${escapeHtml(COMPLIANCE_CONFIG.brandName)} • ${escapeHtml(COMPLIANCE_CONFIG.legalEntityName)}</span>
    <span>Generated from live catalog &amp; compliance configuration</span>
  </div>
</body>
</html>`;

  const htmlPath = path.join(docsDir, "MedShield-India-Website-Documentation.html");
  await fs.writeFile(htmlPath, html, "utf8");
  console.log("Wrote HTML documentation to:", htmlPath);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

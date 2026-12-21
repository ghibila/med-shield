# MedShield India — CDSCO-Compliant Medical Devices & Orthopaedic E-Commerce Platform

An end-to-end **B2C & B2B Hybrid** Next.js (App Router + TypeScript + Tailwind CSS) e-commerce starter built for India's Medical Devices Rules, 2017 (CDSCO) and low-inventory operations.

## Key Implemented Capabilities

1. **Product Risk Tiers & Catalog (`src/data/catalog.ts`)**
   - **Class A (Lowest Risk):** Digital thermometers, mechanical heating pads, hot water bags, manual wheelchairs, medical adhesive tape & bandages.
   - **Class B (Low-to-Moderate Risk):** Digital BP monitors, pulse oximeters, glucometers, glucose test strips & lancets, compressor nebulizers & replacement masks, infrared thermometers.
   - **Orthopaedic Support Tiers:** Hinged knee braces, cervical collars, lumbar support belts, medical compression stockings.

2. **Regulatory & Legal Compliance (`src/config/compliance.ts`, `src/lib/compliance.ts`)**
   - Site-wide display of **Form MD-42** registration number, State Wholesale Drug License reference, legal entity details, and seller **GSTIN** in the footer, top bar, `/compliance` page, and generated tax invoices.
   - Strict CDSCO onboarding guardrails (`auditProductCompliance`) blocking unverified/unregistered medical devices from being listed via `/api/products` or the Ops Admin portal.
   - Packaging label & CDSCO registration number surfaced on every product card, detail page, and invoice line item.

3. **Operational Cost & Repeat Revenue Architecture**
   - **B2C + B2B Hybrid Pricing (`src/lib/pricing.ts`):** Mode switcher toggles between patient retail pricing and clinic/hospital bulk slab pricing, plus B2B GSTIN validation (`isValidGstin`) and CGST/SGST tax invoice generation (`POST /api/orders`).
   - **Just-In-Time (JIT) Low-Inventory Model:** Tracks `JIT_DISTRIBUTOR` vs `SMALL_BATCH` SKUs (e.g., Medikabazaar fulfillment) and calculates on-hand inventory capital in `/admin`.
   - **The Consumables Hook:** Low-margin hook devices (glucometers, nebulizers) automatically surface compatible recurring consumables (test strips, lancets, replacement masks) with 1-click starter bundles and 30–60 day reorder reminders.

## Before Going Live

Update the placeholder regulatory & entity fields in [`src/config/compliance.ts`](src/config/compliance.ts) with your issued **Form MD-42** number, **GSTIN**, corporate bank / payment gateway credentials, and verified product packaging images.

## Scripts

```bash
npm run dev    # Start development server on http://localhost:3000
npm test       # Run compliance, GSTIN, pricing & catalog tests
npm run build  # Production TypeScript & Next.js build verification
```

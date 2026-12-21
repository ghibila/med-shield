import type { Product } from "@/types/catalog";

export interface ComplianceAuditResult {
  compliant: boolean;
  errors: string[];
  warnings: string[];
}

const CDSCO_PATTERN = /^[A-Z]{2,6}[-/][A-Z0-9-/]{4,30}$/i;
const GSTIN_PATTERN = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const HSN_PATTERN = /^[0-9]{4,8}$/;

/**
 * Validates Indian 15-character GSTIN format (required for B2B tax credit & gateway activation).
 */
export function isValidGstin(gstin: string): boolean {
  return GSTIN_PATTERN.test(gstin.trim().toUpperCase());
}

/**
 * Enforces strict CDSCO sourcing & listing rules on every medical device.
 * Blocks unbranded, un-registered electronic devices or missing manufacturer license info.
 */
export function auditProductCompliance(product: Product): ComplianceAuditResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!product.isVerifiedSource) {
    errors.push("Listing blocked: device must come from a CDSCO-registered manufacturer or licensed importer.");
  }

  const license = product.cdscoLicenseNumber.trim();
  if (!license || !CDSCO_PATTERN.test(license)) {
    errors.push("Valid manufacturer/importer CDSCO license number is mandatory on product details.");
  }

  if (!product.manufacturerName.trim()) {
    errors.push("Manufacturer name is required for regulatory traceability.");
  }

  if (!product.packagingVerificationNotes.trim()) {
    errors.push("Packaging label verification notes must be recorded for customer safety.");
  }

  if (!HSN_PATTERN.test(product.hsnCode.trim())) {
    errors.push("Valid 4-8 digit HSN code is required for GST invoicing.");
  }

  if (product.riskClass === "Class B" && product.b2cPriceInr <= 0) {
    errors.push("Class B product price must be positive.");
  }

  if (product.sourcingModel === "JIT_DISTRIBUTOR" && product.onHandUnits > 10) {
    warnings.push("JIT SKU currently shows >10 on-hand units; review stock levels to keep inventory lean.");
  }

  if (product.isHookDevice && product.compatibleConsumableIds.length === 0) {
    warnings.push("Hook device has no linked recurring consumables configured.");
  }

  return {
    compliant: errors.length === 0,
    errors,
    warnings,
  };
}

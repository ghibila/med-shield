import assert from "node:assert/strict";
import test from "node:test";
import { INITIAL_CATALOG } from "../src/data/catalog";
import { auditProductCompliance, isValidGstin } from "../src/lib/compliance";
import { calculateInvoiceBreakdown, getEffectiveUnitPriceInr } from "../src/lib/pricing";
import type { Product } from "../src/types/catalog";

test("all initial catalog SKUs pass strict CDSCO compliance audit", () => {
  assert.ok(INITIAL_CATALOG.length >= 16, "Expected full Class A, B, and Ortho catalog");
  for (const product of INITIAL_CATALOG) {
    const result = auditProductCompliance(product);
    assert.equal(
      result.compliant,
      true,
      `Expected ${product.sku} to be compliant, got errors: ${result.errors.join("; ")}`
    );
  }
});

test("compliance audit rejects unverified or unregistered medical devices", () => {
  const unverifiedElectronicDevice: Product = {
    ...INITIAL_CATALOG[0],
    id: "bad-1",
    sku: "BAD-001",
    riskClass: "Class B",
    isVerifiedSource: false,
    cdscoLicenseNumber: "NONE",
  };

  const result = auditProductCompliance(unverifiedElectronicDevice);
  assert.equal(result.compliant, false);
  assert.ok(result.errors.length >= 2);
});

test("Indian GSTIN validator accepts valid format and rejects invalid strings", () => {
  assert.equal(isValidGstin("27AABCU9603R1ZM"), true);
  assert.equal(isValidGstin("29AAACB1234F1Z5"), true);
  assert.equal(isValidGstin("INVALID123"), false);
  assert.equal(isValidGstin("27AABCU9603R1Z"), false);
});

test("B2B mode applies bulk volume pricing tiers while B2C uses retail price", () => {
  const strips = INITIAL_CATALOG.find((p) => p.id === "prod-glucose-strips");
  assert.ok(strips, "Expected glucose test strips SKU");

  assert.equal(getEffectiveUnitPriceInr(strips, "B2C", 1), strips.b2cPriceInr);
  assert.equal(getEffectiveUnitPriceInr(strips, "B2C", 50), strips.b2cPriceInr);
  assert.equal(getEffectiveUnitPriceInr(strips, "B2B", 10), 595);
  assert.equal(getEffectiveUnitPriceInr(strips, "B2B", 50), 510);
});

test("invoice breakdown computes CGST/SGST and preserves CDSCO license numbers", () => {
  const productsById = new Map(INITIAL_CATALOG.map((p) => [p.id, p]));
  const breakdown = calculateInvoiceBreakdown(
    [
      { productId: "prod-glucometer-kit", quantity: 1, subscribeReorder: false },
      { productId: "prod-glucose-strips", quantity: 10, subscribeReorder: true },
    ],
    productsById,
    "B2B"
  );

  assert.equal(breakdown.items.length, 2);
  // 1 glucometer (549) + 10 strips @ 595 (5950) = 6499
  assert.equal(breakdown.grandTotalInr, 6499);
  assert.equal(
    Math.round((breakdown.subtotalExclGstInr + breakdown.totalGstInr) * 100) / 100,
    breakdown.grandTotalInr
  );
  assert.equal(
    Math.round((breakdown.cgstInr + breakdown.sgstInr) * 100) / 100,
    breakdown.totalGstInr
  );
  assert.ok(breakdown.items.every((item) => item.cdscoLicenseNumber.length > 0));
});

test("hook devices only reference valid consumable SKUs in the catalog", () => {
  const ids = new Set(INITIAL_CATALOG.map((p) => p.id));
  const hookDevices = INITIAL_CATALOG.filter((p) => p.isHookDevice);
  assert.ok(hookDevices.length >= 2);
  for (const device of hookDevices) {
    assert.ok(device.compatibleConsumableIds.length > 0);
    for (const cid of device.compatibleConsumableIds) {
      assert.ok(ids.has(cid), `Missing compatible consumable ${cid} for ${device.sku}`);
    }
  }
});

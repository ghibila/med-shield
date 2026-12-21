import { NextResponse } from "next/server";
import { COMPLIANCE_CONFIG, RISK_TIER_METADATA } from "@/config/compliance";
import { auditProductCompliance } from "@/lib/compliance";
import { getAllProducts } from "@/lib/store";

export async function GET() {
  const products = await getAllProducts();
  const auditResults = products.map((product) => ({
    id: product.id,
    sku: product.sku,
    name: product.name,
    riskClass: product.riskClass,
    cdscoLicenseNumber: product.cdscoLicenseNumber,
    sourcingModel: product.sourcingModel,
    onHandUnits: product.onHandUnits,
    ...auditProductCompliance(product),
  }));

  return NextResponse.json({
    entity: COMPLIANCE_CONFIG,
    tiers: RISK_TIER_METADATA,
    summary: {
      totalSkus: products.length,
      compliantSkus: auditResults.filter((r) => r.compliant).length,
      jitSkus: products.filter((p) => p.sourcingModel === "JIT_DISTRIBUTOR").length,
      zeroStockSkus: products.filter((p) => p.onHandUnits === 0).length,
    },
    audits: auditResults,
  });
}

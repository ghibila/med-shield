import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { addVerifiedProduct, getAllProducts } from "@/lib/store";
import type { Product } from "@/types/catalog";

export async function GET() {
  const products = await getAllProducts();
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json(
      { error: "Employee authentication required to list new medical devices." },
      { status: 401 }
    );
  }
  if (currentUser.role !== "EMPLOYEE") {
    return NextResponse.json(
      { error: "Forbidden: Only Employee Management staff can onboard catalog SKUs." },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as Partial<Product>;
    const slugBase = (body.name || "device")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const candidate: Product = {
      id: body.id || `prod-${Date.now()}`,
      slug: body.slug || `${slugBase}-${Date.now().toString().slice(-4)}`,
      sku: (body.sku || `MS-NEW-${Date.now().toString().slice(-4)}`).toUpperCase(),
      name: body.name || "",
      shortDescription: body.shortDescription || "",
      riskClass: body.riskClass || "Class A",
      category: body.category || "General Medical",
      cdscoLicenseNumber: body.cdscoLicenseNumber || "",
      manufacturerName: body.manufacturerName || "",
      importerName: body.importerName || undefined,
      isVerifiedSource: Boolean(body.isVerifiedSource),
      packagingVerificationNotes: body.packagingVerificationNotes || "",
      packagingLotFormat: body.packagingLotFormat || "LOT-XX-YYMM-XXXX",
      hsnCode: body.hsnCode || "",
      gstRatePercent: body.gstRatePercent === 5 || body.gstRatePercent === 18 ? body.gstRatePercent : 12,
      mrpInr: Number(body.mrpInr || 0),
      b2cPriceInr: Number(body.b2cPriceInr || 0),
      b2bTiers: Array.isArray(body.b2bTiers) ? body.b2bTiers : [],
      estimatedCostInr: Number(body.estimatedCostInr || 0),
      sourcingModel: body.sourcingModel || "JIT_DISTRIBUTOR",
      distributorSource: body.distributorSource || "Medikabazaar Verified Wholesale",
      leadTimeDays: Number(body.leadTimeDays ?? 2),
      onHandUnits: Number(body.onHandUnits ?? 0),
      minBatchQty: Number(body.minBatchQty ?? 1),
      isHookDevice: Boolean(body.isHookDevice),
      isConsumable: Boolean(body.isConsumable),
      compatibleConsumableIds: Array.isArray(body.compatibleConsumableIds) ? body.compatibleConsumableIds : [],
      reorderIntervalDays: body.reorderIntervalDays ? Number(body.reorderIntervalDays) : undefined,
      highlights: Array.isArray(body.highlights) && body.highlights.length > 0 ? body.highlights : ["CDSCO Verified Source"],
      accentTheme: body.riskClass === "Orthopaedic Support" ? "amber" : body.riskClass === "Class B" ? "blue" : "teal",
    };

    const result = await addVerifiedProduct(candidate);
    if (!result.ok) {
      return NextResponse.json({ error: "Compliance validation failed", details: result.errors }, { status: 400 });
    }

    return NextResponse.json({ product: result.product }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}

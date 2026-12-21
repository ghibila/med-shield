import type { BuyerMode, CartItem, InvoiceLineItem, Product } from "@/types/catalog";

/**
 * Resolves the unit price (INR, inclusive or pre-GST depending on catalog convention —
 * here catalog prices are GST-inclusive MRP/selling prices, and GST is extracted for invoice transparency).
 */
export function getEffectiveUnitPriceInr(product: Product, buyerMode: BuyerMode, quantity: number): number {
  if (buyerMode === "B2C" || product.b2bTiers.length === 0) {
    return product.b2cPriceInr;
  }

  const sortedTiers = [...product.b2bTiers].sort((a, b) => b.minQty - a.minQty);
  const matched = sortedTiers.find((tier) => quantity >= tier.minQty);
  return matched ? matched.unitPriceInr : product.b2cPriceInr;
}

export function getGrossMarginPercent(sellingPriceInr: number, estimatedCostInr: number): number {
  if (sellingPriceInr <= 0) return 0;
  return Math.round(((sellingPriceInr - estimatedCostInr) / sellingPriceInr) * 100);
}

export function calculateInvoiceBreakdown(
  cartItems: CartItem[],
  productsById: Map<string, Product>,
  buyerMode: BuyerMode
): {
  items: InvoiceLineItem[];
  subtotalExclGstInr: number;
  cgstInr: number;
  sgstInr: number;
  totalGstInr: number;
  grandTotalInr: number;
} {
  const items: InvoiceLineItem[] = [];
  let subtotalExclGstInr = 0;
  let totalGstInr = 0;
  let grandTotalInr = 0;

  for (const cartItem of cartItems) {
    if (cartItem.quantity <= 0) continue;
    const product = productsById.get(cartItem.productId);
    if (!product) continue;

    const unitPriceInclGst = getEffectiveUnitPriceInr(product, buyerMode, cartItem.quantity);
    const lineTotalInr = roundCurrency(unitPriceInclGst * cartItem.quantity);
    const divisor = 1 + product.gstRatePercent / 100;
    const lineExclGst = roundCurrency(lineTotalInr / divisor);
    const lineGst = roundCurrency(lineTotalInr - lineExclGst);
    const unitExclGst = roundCurrency(unitPriceInclGst / divisor);

    items.push({
      productId: product.id,
      sku: product.sku,
      name: product.name,
      riskClass: product.riskClass,
      cdscoLicenseNumber: product.cdscoLicenseNumber,
      hsnCode: product.hsnCode,
      quantity: cartItem.quantity,
      unitPriceExclGst: unitExclGst,
      gstRatePercent: product.gstRatePercent,
      gstAmount: lineGst,
      lineTotalInr,
      sourcingModel: product.sourcingModel,
      subscribeReorder: cartItem.subscribeReorder,
    });

    subtotalExclGstInr = roundCurrency(subtotalExclGstInr + lineExclGst);
    totalGstInr = roundCurrency(totalGstInr + lineGst);
    grandTotalInr = roundCurrency(grandTotalInr + lineTotalInr);
  }

  const cgstInr = roundCurrency(totalGstInr / 2);
  const sgstInr = roundCurrency(totalGstInr - cgstInr);

  return {
    items,
    subtotalExclGstInr,
    cgstInr,
    sgstInr,
    totalGstInr,
    grandTotalInr,
  };
}

export function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

export function formatInr(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

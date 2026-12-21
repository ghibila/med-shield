export type RiskClass = "Class A" | "Class B" | "Orthopaedic Support";

export type SourcingModel = "JIT_DISTRIBUTOR" | "SMALL_BATCH" | "IN_STOCK";

export type BuyerMode = "B2C" | "B2B";

export interface B2BPriceTier {
  minQty: number;
  unitPriceInr: number;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  shortDescription: string;
  riskClass: RiskClass;
  category: string;
  /** Manufacturer or licensed importer's CDSCO registration/license number */
  cdscoLicenseNumber: string;
  manufacturerName: string;
  importerName?: string;
  isVerifiedSource: boolean;
  packagingVerificationNotes: string;
  packagingLotFormat: string;
  hsnCode: string;
  gstRatePercent: 5 | 12 | 18;
  mrpInr: number;
  b2cPriceInr: number;
  b2bTiers: B2BPriceTier[];
  estimatedCostInr: number;
  sourcingModel: SourcingModel;
  distributorSource: string;
  leadTimeDays: number;
  onHandUnits: number;
  minBatchQty: number;
  /** Consumables Hook flags */
  isHookDevice: boolean;
  isConsumable: boolean;
  compatibleConsumableIds: string[];
  reorderIntervalDays?: number;
  highlights: string[];
  accentTheme: "teal" | "blue" | "amber" | "slate";
}

export interface CartItem {
  productId: string;
  quantity: number;
  subscribeReorder: boolean;
}

export interface InvoiceLineItem {
  productId: string;
  sku: string;
  name: string;
  riskClass: RiskClass;
  cdscoLicenseNumber: string;
  hsnCode: string;
  quantity: number;
  unitPriceExclGst: number;
  gstRatePercent: number;
  gstAmount: number;
  lineTotalInr: number;
  sourcingModel: SourcingModel;
  subscribeReorder: boolean;
}

export interface OrderRecord {
  orderId: string;
  createdAt: string;
  userId?: string;
  userRole?: string;
  buyerMode: BuyerMode;
  customerName: string;
  organizationName?: string;
  buyerGstin?: string;
  phone: string;
  email: string;
  shippingAddress: string;
  paymentMethod: "UPI" | "CARD_NETBANKING" | "B2B_NEFT_PO";
  paymentStatus: "PAID_SIMULATED" | "PENDING_PO_VERIFICATION";
  sellerFormMd42: string;
  sellerGstin: string;
  items: InvoiceLineItem[];
  subtotalExclGstInr: number;
  cgstInr: number;
  sgstInr: number;
  totalGstInr: number;
  grandTotalInr: number;
}

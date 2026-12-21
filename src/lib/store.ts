import { promises as fs } from "node:fs";
import path from "node:path";
import { COMPLIANCE_CONFIG } from "@/config/compliance";
import { INITIAL_CATALOG } from "@/data/catalog";
import { auditProductCompliance, isValidGstin } from "@/lib/compliance";
import { calculateInvoiceBreakdown } from "@/lib/pricing";
import type { BuyerMode, CartItem, OrderRecord, Product } from "@/types/catalog";

const DATA_DIR = path.join(process.cwd(), "data");
const CUSTOM_PRODUCTS_FILE = path.join(DATA_DIR, "custom-products.json");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readJsonFile<T>(filePath: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function getAllProducts(): Promise<Product[]> {
  const custom = await readJsonFile<Product[]>(CUSTOM_PRODUCTS_FILE, []);
  return [...INITIAL_CATALOG, ...custom];
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const all = await getAllProducts();
  return all.find((p) => p.slug === slug);
}

export async function addVerifiedProduct(product: Product): Promise<{
  ok: boolean;
  product?: Product;
  errors?: string[];
}> {
  const audit = auditProductCompliance(product);
  if (!audit.compliant) {
    return { ok: false, errors: audit.errors };
  }

  const existing = await getAllProducts();
  if (existing.some((p) => p.sku.toLowerCase() === product.sku.toLowerCase() || p.slug === product.slug)) {
    return { ok: false, errors: ["A product with this SKU or slug already exists."] };
  }

  await ensureDataDir();
  const custom = await readJsonFile<Product[]>(CUSTOM_PRODUCTS_FILE, []);
  custom.push(product);
  await fs.writeFile(CUSTOM_PRODUCTS_FILE, JSON.stringify(custom, null, 2), "utf8");
  return { ok: true, product };
}

export async function getAllOrders(): Promise<OrderRecord[]> {
  const orders = await readJsonFile<OrderRecord[]>(ORDERS_FILE, []);
  return [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getOrdersForUser(userId: string, email: string): Promise<OrderRecord[]> {
  const all = await getAllOrders();
  const normalizedEmail = email.trim().toLowerCase();
  return all.filter(
    (o) => o.userId === userId || o.email.toLowerCase() === normalizedEmail
  );
}

export interface CreateOrderInput {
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
  items: CartItem[];
}

export async function createOrder(input: CreateOrderInput): Promise<{
  ok: boolean;
  order?: OrderRecord;
  errors?: string[];
}> {
  const errors: string[] = [];

  if (!input.customerName.trim()) errors.push("Customer or contact name is required.");
  if (!input.phone.trim()) errors.push("Phone number is required.");
  if (!input.email.trim()) errors.push("Email address is required.");
  if (!input.shippingAddress.trim()) errors.push("Shipping address is required.");
  if (!input.items || input.items.length === 0) errors.push("Cart cannot be empty.");

  if (input.buyerMode === "B2B") {
    if (!input.organizationName?.trim()) {
      errors.push("Clinic, hospital, or business name is required for B2B orders.");
    }
    if (input.buyerGstin && input.buyerGstin.trim() && !isValidGstin(input.buyerGstin)) {
      errors.push("Provided B2B GSTIN does not match the 15-character Indian GSTIN format.");
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const allProducts = await getAllProducts();
  const productsById = new Map(allProducts.map((p) => [p.id, p]));
  const breakdown = calculateInvoiceBreakdown(input.items, productsById, input.buyerMode);

  if (breakdown.items.length === 0) {
    return { ok: false, errors: ["No valid products found in cart."] };
  }

  const order: OrderRecord = {
    orderId: `MS-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`,
    createdAt: new Date().toISOString(),
    userId: input.userId,
    userRole: input.userRole,
    buyerMode: input.buyerMode,
    customerName: input.customerName.trim(),
    organizationName: input.organizationName?.trim() || undefined,
    buyerGstin: input.buyerGstin?.trim().toUpperCase() || undefined,
    phone: input.phone.trim(),
    email: input.email.trim(),
    shippingAddress: input.shippingAddress.trim(),
    paymentMethod: input.paymentMethod,
    paymentStatus: input.paymentMethod === "B2B_NEFT_PO" ? "PENDING_PO_VERIFICATION" : "PAID_SIMULATED",
    sellerFormMd42: COMPLIANCE_CONFIG.formMd42Number,
    sellerGstin: COMPLIANCE_CONFIG.gstin,
    items: breakdown.items,
    subtotalExclGstInr: breakdown.subtotalExclGstInr,
    cgstInr: breakdown.cgstInr,
    sgstInr: breakdown.sgstInr,
    totalGstInr: breakdown.totalGstInr,
    grandTotalInr: breakdown.grandTotalInr,
  };

  await ensureDataDir();
  const existing = await readJsonFile<OrderRecord[]>(ORDERS_FILE, []);
  existing.push(order);
  await fs.writeFile(ORDERS_FILE, JSON.stringify(existing, null, 2), "utf8");

  return { ok: true, order };
}

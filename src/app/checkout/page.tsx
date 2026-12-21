import { CheckoutClient } from "@/components/CheckoutClient";
import { getAllProducts } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const products = await getAllProducts();
  return <CheckoutClient products={products} />;
}

import { CatalogBrowser } from "@/components/CatalogBrowser";
import { getAllProducts } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await getAllProducts();
  return <CatalogBrowser products={products} />;
}

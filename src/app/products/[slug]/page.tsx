import { notFound } from "next/navigation";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { getAllProducts, getProductBySlug } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const allProducts = await getAllProducts();
  const compatibleConsumables = allProducts.filter((p) =>
    product.compatibleConsumableIds.includes(p.id)
  );

  return (
    <ProductDetailClient
      product={product}
      compatibleConsumables={compatibleConsumables}
    />
  );
}

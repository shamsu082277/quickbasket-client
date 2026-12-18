import { notFound } from "next/navigation";
import { ProductDetailView } from "@/features/catalog";
import { getCategories, getProductBySlug, getVendorById } from "@/services";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const [vendor, categories] = await Promise.all([
    getVendorById(product.vendorId),
    getCategories(),
  ]);
  const category = categories.find(
    (item) => item.slug === product.categorySlug,
  );

  if (!vendor || !category) {
    notFound();
  }

  return (
    <ProductDetailView
      product={product}
      vendor={vendor}
      categoryName={category.name}
    />
  );
}

import { notFound } from "next/navigation";
import { ShopStorefront } from "@/features/vendors";
import { getCategories, getProductsByVendor, getVendorBySlug } from "@/services";

export default async function ShopPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const vendor = await getVendorBySlug(slug);

  if (!vendor) {
    notFound();
  }

  const [products, categories] = await Promise.all([
    getProductsByVendor(vendor.id),
    getCategories(),
  ]);
  const shopProducts = products.filter(
    (product) => product.vendorId === vendor.id,
  );

  return (
    <ShopStorefront
      vendor={vendor}
      categories={categories}
      products={shopProducts}
    />
  );
}

import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ShopStorefront } from "@/features/vendors";
import { getCategories, getProductsByVendor, getVendorBySlug } from "@/services";

export default function ShopPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main
          aria-label="Loading shop"
          className="min-h-screen bg-canvas px-5 py-10 sm:px-8"
        >
          <div className="mx-auto max-w-7xl animate-pulse space-y-8">
            <div className="h-5 w-36 rounded bg-border/70" />
            <div className="h-64 rounded-3xl bg-surface sm:h-80" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index} className="h-72 rounded-2xl bg-surface" />
              ))}
            </div>
          </div>
        </main>
      }
    >
      <ShopPageContent params={params} />
    </Suspense>
  );
}

async function ShopPageContent({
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

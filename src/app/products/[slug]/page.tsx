import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ProductDetailView } from "@/features/catalog";
import { getCategories, getProductBySlug, getVendorById } from "@/services";

export default function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main
          aria-label="Loading product"
          className="min-h-screen bg-canvas px-5 py-10 sm:px-8"
        >
          <div className="mx-auto max-w-7xl animate-pulse space-y-6">
            <div className="h-5 w-32 rounded bg-border/70" />
            <div className="grid gap-8 lg:grid-cols-2">
              <div className="aspect-square rounded-3xl bg-surface" />
              <div className="space-y-5 py-4">
                <div className="h-8 w-3/4 rounded bg-border/70" />
                <div className="h-5 w-1/2 rounded bg-border/70" />
                <div className="h-12 w-40 rounded-xl bg-surface" />
                <div className="h-28 rounded-2xl bg-surface" />
              </div>
            </div>
          </div>
        </main>
      }
    >
      <ProductPageContent params={params} />
    </Suspense>
  );
}

async function ProductPageContent({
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

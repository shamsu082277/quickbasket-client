import { HomeStorefront } from "@/features/home";
import {
  getCategories,
  getFeaturedProducts,
  getNearbyVendors,
} from "@/services";

export default async function HomePage() {
  const [categories, vendors, products] = await Promise.all([
    getCategories(),
    getNearbyVendors(),
    getFeaturedProducts(),
  ]);

  return (
    <HomeStorefront
      categories={categories}
      vendors={vendors}
      products={products}
    />
  );
}

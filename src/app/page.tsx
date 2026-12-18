import { HomeStorefront } from "@/features/home";
import {
  getCategories,
  getDeliveryZones,
  getFeaturedProducts,
  getNearbyVendors,
} from "@/services";

export default async function HomePage() {
  const [zones, categories, vendors, products] = await Promise.all([
    getDeliveryZones(),
    getCategories(),
    getNearbyVendors(),
    getFeaturedProducts(),
  ]);

  return (
    <HomeStorefront
      zones={zones}
      categories={categories}
      vendors={vendors}
      products={products}
    />
  );
}

import type { Category } from "@/types";

export const MOCK_CATEGORIES: Category[] = [
  {
    id: "cat-produce",
    slug: "fresh-produce",
    name: "Fresh Produce",
    description: "Farm-picked greens, seasonal fruit, and herbs",
    itemCount: 148,
    iconName: "leaf",
  },
  {
    id: "cat-bakery",
    slug: "bakery-bread",
    name: "Bakery & Bread",
    description: "Warm sourdough loaves, pastries, and bagels",
    itemCount: 64,
    iconName: "croissant",
  },
  {
    id: "cat-dairy",
    slug: "dairy-eggs",
    name: "Dairy & Eggs",
    description: "Pasture-raised eggs, local milk, and farm cheeses",
    itemCount: 82,
    iconName: "milk",
  },
  {
    id: "cat-seafood",
    slug: "butcher-seafood",
    name: "Butcher & Seafood",
    description: "Day-boat fillets and pasture-raised cuts",
    itemCount: 51,
    iconName: "fish",
  },
  {
    id: "cat-pantry",
    slug: "pantry-staples",
    name: "Pantry Staples",
    description: "Olive oils, dry grains, sauces, and spices",
    itemCount: 210,
    iconName: "jar",
  },
  {
    id: "cat-organic",
    slug: "organic-local",
    name: "Organic & Local",
    description: "Small-batch neighborhood harvests and honey",
    itemCount: 95,
    iconName: "apple",
  },
];

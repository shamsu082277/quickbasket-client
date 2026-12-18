import { Card } from "@/components";
import type { Category } from "@/types";

const CATEGORY_MONOGRAM: Record<Category["iconName"], string> = {
  leaf: "FP",
  croissant: "BK",
  milk: "DE",
  fish: "BS",
  jar: "PS",
  apple: "OL",
};

export interface CategoryGridProps {
  categories: Category[];
}

export function CategoryGrid({ categories }: CategoryGridProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {categories.map((category) => (
        <Card
          key={category.id}
          variant="interactive"
          padding="sm"
          className="flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft font-mono text-xs font-semibold text-primary-ink"
              aria-hidden="true"
            >
              {CATEGORY_MONOGRAM[category.iconName]}
            </span>
            <span className="text-xs font-medium text-ink-subtle tabular-nums">
              {category.itemCount} items
            </span>
          </div>
          <div>
            <h3 className="font-display text-sm font-semibold text-ink">
              {category.name}
            </h3>
            <p className="mt-0.5 line-clamp-2 text-xs text-ink-muted">
              {category.description}
            </p>
          </div>
        </Card>
      ))}
    </div>
  );
}

"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { Card } from "@/components";
import { cn } from "@/lib";
import type { Category } from "@/types";

const CATEGORY_ICONS: Record<Category["iconName"], ReactNode> = {
  leaf: (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
    </svg>
  ),
  croissant: (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d="M4.6 13.11 10.2 10l-3.8-4.7C4.8 6.5 3.8 8.3 3.4 10.5c-.3 1.4.2 2.2 1.2 2.6Z" />
      <path d="M19.4 13.11 13.8 10l3.8-4.7c1.6 1.2 2.6 3 3 5.2.3 1.4-.2 2.2-1.2 2.6Z" />
      <path d="M10.2 10h3.6l1.7 5.5c.3 1-.4 2-1.5 2H10c-1.1 0-1.8-1-.5-2L10.2 10Z" />
    </svg>
  ),
  milk: (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d="M8 2h8" />
      <path d="M9 2v2.789a4 4 0 0 1-.672 2.219l-.656.984A4 4 0 0 0 7 10.212V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9.789a4 4 0 0 0-.672-2.219l-.656-.984A4 4 0 0 1 15 4.788V2" />
      <path d="M7 14h10" />
    </svg>
  ),
  fish: (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6-3.56 0-7.56-2.53-8.5-6Z" />
      <path d="M18 12v.5" />
      <path d="M6.5 12 2 9v6l4.5-3Z" />
    </svg>
  ),
  jar: (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d="M7 4h10" />
      <rect x="6" y="7" width="12" height="14" rx="3" />
      <path d="M6 12h12" />
    </svg>
  ),
  apple: (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d="M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z" />
      <path d="M10 2c1 .5 2 2 2 5" />
    </svg>
  ),
  coffee: (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
      <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
      <path d="M6 2v2" />
      <path d="M10 2v2" />
      <path d="M14 2v2" />
    </svg>
  ),
  salad: (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d="M7 21h10" />
      <path d="M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z" />
      <path d="M11.38 12a2.4 2.4 0 0 1-.4-4.77 2.4 2.4 0 0 1 3.2-2.77 2.4 2.4 0 0 1 3.47-.63 2.4 2.4 0 0 1 3.37 3.37 2.4 2.4 0 0 1-1.1 3.7 2.51 2.51 0 0 1 .03 1.1" />
    </svg>
  ),
};

export interface CategoryGridProps {
  categories: Category[];
  selectedSlug?: string | null;
  onSelectCategory?: (slug: string | null) => void;
}

export function CategoryGrid({
  categories,
  selectedSlug = null,
  onSelectCategory,
}: CategoryGridProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-4">
      {categories.map((category) => {
        const isSelected = selectedSlug === category.slug;
        const cardContent = (
          <Card
            variant="interactive"
            padding="sm"
            className={cn(
              "group flex h-full flex-col justify-between gap-3 text-left",
              isSelected &&
                "border-primary bg-primary-soft/45 ring-1 ring-primary/30",
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-xl transition-colors",
                  isSelected
                    ? "bg-primary text-canvas"
                    : "bg-primary-soft text-primary-ink",
                )}
              >
                {CATEGORY_ICONS[category.iconName]}
              </span>
              <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-ink-subtle tabular-nums">
                {category.itemCount} items
              </span>
            </div>
            <div className="relative h-24 overflow-hidden rounded-xl bg-surface-muted">
              <Image
                src={category.imageUrl}
                alt=""
                fill
                sizes="(max-width: 640px) 50vw, 25vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold text-ink sm:text-base">
                {category.name}
              </h3>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                {category.description}
              </p>
            </div>
          </Card>
        );

        if (!onSelectCategory) {
          return <div key={category.id}>{cardContent}</div>;
        }

        return (
          <button
            key={category.id}
            type="button"
            onClick={() =>
              onSelectCategory(isSelected ? null : category.slug)
            }
            aria-pressed={isSelected}
            className="h-full rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
          >
            {cardContent}
          </button>
        );
      })}
    </div>
  );
}

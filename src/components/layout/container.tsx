import type { ElementType, HTMLAttributes } from "react";
import { cn } from "@/lib";

export type ContainerSize = "sm" | "md" | "lg" | "xl" | "full";

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  as?: ElementType;
  size?: ContainerSize;
}

const CONTAINER_MAX_WIDTH: Record<ContainerSize, string> = {
  sm: "max-w-3xl",
  md: "max-w-5xl",
  lg: "max-w-7xl",
  xl: "max-w-[1400px]",
  full: "max-w-full",
};

export function Container({
  as: Component = "div",
  size = "lg",
  className,
  ...props
}: ContainerProps) {
  return (
    <Component
      className={cn(
        "mx-auto w-full px-4 sm:px-6 lg:px-8",
        CONTAINER_MAX_WIDTH[size],
        className,
      )}
      {...props}
    />
  );
}

export type SectionSpacing = "sm" | "md" | "lg";

export interface SectionProps extends HTMLAttributes<HTMLElement> {
  spacing?: SectionSpacing;
}

const SECTION_SPACING: Record<SectionSpacing, string> = {
  sm: "py-6 sm:py-8",
  md: "py-10 sm:py-12",
  lg: "py-14 sm:py-20",
};

export function Section({
  spacing = "md",
  className,
  ...props
}: SectionProps) {
  return (
    <section className={cn(SECTION_SPACING[spacing], className)} {...props} />
  );
}

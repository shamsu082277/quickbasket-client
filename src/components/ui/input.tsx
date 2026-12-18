import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib";

export type InputSize = "sm" | "md" | "lg";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  inputSize?: InputSize;
  leftElement?: ReactNode;
  rightElement?: ReactNode;
  containerClassName?: string;
}

const INPUT_SIZE_CLASSES: Record<InputSize, string> = {
  sm: "h-9 text-sm rounded-lg",
  md: "h-11 text-sm rounded-xl",
  lg: "h-12.5 text-base rounded-xl",
};

export function Input({
  id,
  label,
  hint,
  error,
  inputSize = "md",
  leftElement,
  rightElement,
  className,
  containerClassName,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = error
    ? `${inputId}-error`
    : hint
      ? `${inputId}-hint`
      : undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", containerClassName)}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-ink select-none"
        >
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        {leftElement && (
          <span className="pointer-events-none absolute left-3.5 flex items-center text-ink-subtle">
            {leftElement}
          </span>
        )}

        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={descriptionId}
          className={cn(
            "w-full border bg-surface text-ink placeholder:text-ink-subtle transition-colors duration-150",
            "focus:outline-none focus:ring-2 focus:ring-ring/25 focus:border-primary",
            "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-60",
            error
              ? "border-danger focus:border-danger focus:ring-danger/20"
              : "border-border hover:border-border-strong",
            INPUT_SIZE_CLASSES[inputSize],
            leftElement ? "pl-10" : "pl-3.5",
            rightElement ? "pr-10" : "pr-3.5",
            className,
          )}
          {...props}
        />

        {rightElement && (
          <span className="absolute right-3 flex items-center text-ink-subtle">
            {rightElement}
          </span>
        )}
      </div>

      {error ? (
        <p id={`${inputId}-error`} className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="text-xs text-ink-subtle">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

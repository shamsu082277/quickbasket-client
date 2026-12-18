export type ClassValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | ClassValue[];

function flattenClassValues(values: ClassValue[], output: string[]): void {
  for (const value of values) {
    if (!value) continue;
    if (typeof value === "string" || typeof value === "number") {
      output.push(String(value));
    } else if (Array.isArray(value)) {
      flattenClassValues(value, output);
    }
  }
}

/**
 * Combines conditional class names into a clean whitespace-separated string.
 */
export function cn(...inputs: ClassValue[]): string {
  const classes: string[] = [];
  flattenClassValues(inputs, classes);
  return classes.join(" ");
}

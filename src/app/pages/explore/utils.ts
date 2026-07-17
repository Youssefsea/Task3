/** Joins truthy class name fragments together (Angular version of the `cn` helper). */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

/** Returns the first usable image URL out of a possibly JSON-encoded / comma separated string. */
export function getFirstImage(image?: string | null): string {
  if (!image) return '';
  try {
    const parsed = JSON.parse(image);
    if (Array.isArray(parsed)) return parsed[0] || '';
    return image;
  } catch {
    return image.split(',')[0]?.trim() || image;
  }
}

/** Returns every image URL for a dish, whether stored as JSON array or comma separated string. */
export function parseDishImages(image?: string | null): string[] {
  if (!image) return [];
  try {
    const parsed = JSON.parse(image);
    if (Array.isArray(parsed)) return parsed.filter(Boolean);
    return [image];
  } catch {
    return image.split(',').map((s) => s.trim()).filter(Boolean);
  }
}

/** Formats a price the same way the previous React app did (EGP, "ج.م"). */
export function formatCurrency(value: number): string {
  return `${(value ?? 0).toFixed(2)} ج.م`;
}

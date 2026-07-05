import { randomBytes } from "node:crypto";

export function slugify(name: string) {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || randomBytes(3).toString("hex")
  );
}

// append a short random suffix on collision
export async function uniqueSlug(name: string, exists: (slug: string) => Promise<boolean>) {
  const base = slugify(name);
  if (!(await exists(base))) return base;
  return `${base}-${randomBytes(2).toString("hex")}`;
}

// tiny FormData helpers for server actions
export function s(fd: FormData, name: string): string {
  const v = fd.get(name);
  return typeof v === "string" ? v.trim() : "";
}

export function opt(fd: FormData, name: string): string | null {
  return s(fd, name) || null;
}

export function num(fd: FormData, name: string): number | null {
  const v = s(fd, name);
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export type ActionState = { error: string } | { ok: true } | null;

export function isUniqueError(e: unknown): boolean {
  return typeof e === "object" && e !== null && "code" in e && (e as { code: string }).code === "P2002";
}

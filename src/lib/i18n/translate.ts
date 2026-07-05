export function translate(dict: Record<string, unknown>, key: string, vars?: Record<string, unknown>): string {
  const parts = key.split(".");
  let val: unknown = dict;
  for (const part of parts) {
    if (val === null || val === undefined) break;
    val = (val as Record<string, unknown>)[part];
  }
  if (typeof val !== "string") {
    return key;
  }
  if (vars) {
    return val.replace(/\{\{(\w+)\}\}/g, (_, k) => String((vars as Record<string, unknown>)[k] ?? `{{${k}}}`));
  }
  return val;
}

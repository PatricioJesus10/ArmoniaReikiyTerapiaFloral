export function sanitizeChileanPhoneInput(value: string): string {
  const startsWithPlus = value.trimStart().startsWith("+");
  const digits = value.replace(/\D/g, "");
  return `${startsWithPlus ? "+" : ""}${digits}`.slice(0, 12);
}

export function normalizeChileanMobile(value: string): string | null {
  const compact = value.trim().replace(/[\s().-]/g, "");
  const digits = compact.startsWith("+") ? compact.slice(1) : compact;

  if (/^9\d{8}$/.test(digits)) {
    return `+56${digits}`;
  }
  if (/^569\d{8}$/.test(digits)) {
    return `+${digits}`;
  }

  return null;
}

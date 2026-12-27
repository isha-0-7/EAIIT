export function getVerifyUrl(code: string): string {
  return `${window.location.origin}/certificates?verify=${encodeURIComponent(code)}`;
}

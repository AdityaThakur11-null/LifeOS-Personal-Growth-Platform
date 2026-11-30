export function nameError(name: string): string {
  const value = name.trim();
  const letters = value.match(/\p{L}/gu)?.length ?? 0;
  if (letters < 2) return "Enter a name with at least 2 letters.";
  if (!/^[\p{L}\p{M}]+(?:[ '\u2019.-][\p{L}\p{M}]+)*$/u.test(value))
    return "Use letters, spaces, apostrophes, hyphens, or periods in the name.";
  return "";
}

export function emailError(email: string): string {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? "" : "Enter a valid email address, like you@example.com.";
}

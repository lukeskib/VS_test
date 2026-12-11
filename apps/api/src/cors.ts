export function normalizeOriginPattern(value: string) {
  return value.trim().replace(/\/+$/, "");
}

export function isOriginAllowed(origin: string, configuredPatterns: string[]) {
  return configuredPatterns.some((pattern) => {
    const normalizedPattern = normalizeOriginPattern(pattern);
    if (normalizedPattern === origin) return true;
    if (!normalizedPattern.includes("*")) return false;

    const escaped = normalizedPattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&");
    const expression = new RegExp(`^${escaped.replace(/\*/g, "[a-zA-Z0-9.-]+")}$`);
    return expression.test(origin);
  });
}

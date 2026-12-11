const LOCAL_HOSTNAMES = new Set(["localhost", "127.0.0.1", "::1"]);

function trimTrailingSlash(value: string) {
  return value.replace(/\/$/, "");
}

type RuntimeLocation = Pick<Location, "hostname" | "origin">;

export function resolveApiBaseUrl(configuredBase?: string, runtimeLocation?: RuntimeLocation) {
  if (configuredBase && configuredBase.trim().length > 0) {
    return trimTrailingSlash(configuredBase.trim());
  }

  if (runtimeLocation) {
    const hostname = runtimeLocation.hostname.toLowerCase();
    if (LOCAL_HOSTNAMES.has(hostname)) {
      return "http://localhost:8080/api/v1";
    }
    return `${trimTrailingSlash(runtimeLocation.origin)}/api/v1`;
  }

  return "http://localhost:8080/api/v1";
}

export function getApiConfigurationError(
  configuredBase?: string,
  runtimeLocation?: RuntimeLocation,
  isProduction = false,
) {
  if (!isProduction) return undefined;

  if (!configuredBase?.trim()) {
    return "API configuration is missing. Set VITE_API_BASE_URL to the standalone API URL ending in /api/v1 and redeploy the Web project.";
  }

  let apiUrl: URL;
  try {
    apiUrl = new URL(configuredBase.trim());
  } catch {
    return "VITE_API_BASE_URL must be a valid absolute URL ending in /api/v1.";
  }

  if (apiUrl.protocol !== "https:") {
    return "Production VITE_API_BASE_URL must use HTTPS.";
  }

  if (!apiUrl.pathname.replace(/\/$/, "").endsWith("/api/v1")) {
    return "VITE_API_BASE_URL must end in /api/v1.";
  }

  if (runtimeLocation && apiUrl.origin === trimTrailingSlash(runtimeLocation.origin)) {
    return "VITE_API_BASE_URL points to the Web project. Use the standalone API project URL ending in /api/v1.";
  }

  return undefined;
}

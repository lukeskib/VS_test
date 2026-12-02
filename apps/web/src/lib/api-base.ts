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

import { describe, expect, it } from "vitest";
import { getApiConfigurationError, resolveApiBaseUrl } from "./api-base";

describe("resolveApiBaseUrl", () => {
  it("uses configured value when provided", () => {
    expect(resolveApiBaseUrl("https://api.example.com/api/v1/", undefined)).toBe("https://api.example.com/api/v1");
  });

  it("defaults to localhost API in local browser contexts", () => {
    expect(resolveApiBaseUrl(undefined, { hostname: "localhost", origin: "http://localhost:5173" })).toBe(
      "http://localhost:8080/api/v1",
    );
  });

  it("defaults to same-origin API path in preview/prod browser contexts", () => {
    expect(resolveApiBaseUrl(undefined, { hostname: "preview.example.app", origin: "https://preview.example.app" })).toBe(
      "https://preview.example.app/api/v1",
    );
  });

  it("rejects a missing production API URL", () => {
    expect(getApiConfigurationError(
      undefined,
      { hostname: "app.example.com", origin: "https://app.example.com" },
      true,
    )).toMatch(/missing/i);
  });

  it("rejects a production API URL that points to the Web origin", () => {
    expect(getApiConfigurationError(
      "https://app.example.com/api/v1",
      { hostname: "app.example.com", origin: "https://app.example.com" },
      true,
    )).toMatch(/Web project/);
  });

  it("accepts a standalone production API URL", () => {
    expect(getApiConfigurationError(
      "https://api.example.com/api/v1",
      { hostname: "app.example.com", origin: "https://app.example.com" },
      true,
    )).toBeUndefined();
  });
});

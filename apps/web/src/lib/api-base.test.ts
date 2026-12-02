import { describe, expect, it } from "vitest";
import { resolveApiBaseUrl } from "./api-base";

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
});

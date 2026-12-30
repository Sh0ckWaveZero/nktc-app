import { describe, expect, it } from "bun:test";
import { isAllowedCorsOrigin } from "@/libs/cors";

describe("isAllowedCorsOrigin", () => {
  const allowedDomains = ["nktc-stu.com", ".example.edu"];
  const devOrigins = ["https://dev.internal:3000"];

  it("allows empty origin (non-browser or same-origin requests)", () => {
    expect(isAllowedCorsOrigin(null, allowedDomains, devOrigins)).toBe(true);
  });

  it("allows exact domain and valid subdomains", () => {
    expect(isAllowedCorsOrigin("https://nktc-stu.com", allowedDomains, devOrigins)).toBe(true);
    expect(isAllowedCorsOrigin("https://app.nktc-stu.com", allowedDomains, devOrigins)).toBe(true);
    expect(isAllowedCorsOrigin("https://portal.example.edu", allowedDomains, devOrigins)).toBe(true);
  });

  it("rejects lookalike domains that only share a suffix", () => {
    expect(isAllowedCorsOrigin("https://evilnktc-stu.com", allowedDomains, devOrigins)).toBe(false);
    expect(isAllowedCorsOrigin("https://nktc-stu.com.evil.com", allowedDomains, devOrigins)).toBe(false);
    expect(isAllowedCorsOrigin("https://fakeexample.edu", allowedDomains, devOrigins)).toBe(false);
  });

  it("allows localhost and explicit dev origins only", () => {
    expect(isAllowedCorsOrigin("http://localhost:3000", allowedDomains, devOrigins)).toBe(true);
    expect(isAllowedCorsOrigin("http://127.0.0.1:3001", allowedDomains, devOrigins)).toBe(true);
    expect(isAllowedCorsOrigin("https://dev.internal:3000", allowedDomains, devOrigins)).toBe(true);
    expect(isAllowedCorsOrigin("https://dev.internal:3001", allowedDomains, devOrigins)).toBe(false);
  });

  it("rejects malformed or non-http origins", () => {
    expect(isAllowedCorsOrigin("not-a-url", allowedDomains, devOrigins)).toBe(false);
    expect(isAllowedCorsOrigin("javascript:alert(1)", allowedDomains, devOrigins)).toBe(false);
    expect(isAllowedCorsOrigin("https://localhost.evil.com", allowedDomains, devOrigins)).toBe(false);
  });
});

import { expect, test } from "bun:test";
import { isPushEndpoint } from "../modules/notifications/rules";

test("requires an HTTPS browser provider without credentials or alternate ports", () => {
  expect(isPushEndpoint("https://fcm.googleapis.com/send/123")).toBe(true);
  for (const url of ["invalid", "https://localhost/", "https://fcm.googleapis.com.example.org", "https://user@web.push.apple.com", "http://web.push.apple.com", "https://web.push.apple.com:8080"]) expect(isPushEndpoint(url)).toBe(false);
});

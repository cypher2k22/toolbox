import { authConfig } from "@/auth.config";

const check = (path: string, loggedIn: boolean) =>
  authConfig.callbacks.authorized({
    auth: loggedIn ? { user: { name: "U" }, expires: "" } : null,
    request: { nextUrl: new URL(`http://localhost:3000${path}`) },
  } as never);

describe("Route protection (authorized callback)", () => {
  it("TC-U36 blocks a guest from /dashboard", () => {
    expect(check("/dashboard", false)).toBe(false);
  });

  it("TC-U37 allows a logged-in user on /dashboard", () => {
    expect(check("/dashboard", true)).toBe(true);
  });

  it("TC-U38 redirects a logged-in user away from /login and /register", () => {
    for (const p of ["/login", "/register"]) {
      const res = check(p, true) as Response;
      expect(res.status).toBe(302);
      expect(res.headers.get("location")).toBe("http://localhost:3000/dashboard");
    }
  });

  it("TC-U39 tool pages are public", () => {
    expect(check("/tools/merge-pdf", false)).toBe(true);
    expect(check("/", false)).toBe(true);
  });
});

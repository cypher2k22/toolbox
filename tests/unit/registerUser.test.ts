import { vi } from "vitest";
import bcrypt from "bcryptjs";

const state = vi.hoisted(() => ({
  existing: [] as unknown[],
  inserted: [] as Record<string, unknown>[],
  fail: false,
}));

vi.mock("@/lib/db", () => ({
  db: {
    select: () => ({
      from: () => ({
        where: async () => {
          if (state.fail) throw new Error("ECONNREFUSED 127.0.0.1:5432");
          return state.existing;
        },
      }),
    }),
    insert: () => ({
      values: async (v: Record<string, unknown>) => { state.inserted.push(v); },
    }),
  },
}));

import { registerUser } from "@/app/actions/auth";

const form = (o: Record<string, string>) => {
  const f = new FormData();
  Object.entries(o).forEach(([k, v]) => f.append(k, v));
  return f;
};
const valid = { name: "Sankavi", email: "test.user@example.com", password: "secret123" };

describe("registerUser (server action, DB stubbed)", () => {
  beforeEach(() => { state.existing = []; state.inserted = []; state.fail = false; vi.spyOn(console, "error").mockImplementation(() => {}); });

  it("TC-U30 saves a valid user with a bcrypt hash, never the plain password", async () => {
    const res = await registerUser(null, form(valid));
    expect(res).toEqual({ success: true, message: "Registration successful" });
    expect(state.inserted).toHaveLength(1);
    const row = state.inserted[0];
    expect(row).not.toHaveProperty("password");
    expect(String(row.passwordHash)).toMatch(/^\$2[aby]\$10\$/);
    expect(await bcrypt.compare("secret123", String(row.passwordHash))).toBe(true);
  });

  it("TC-U31 rejects an invalid email", async () => {
    const res = await registerUser(null, form({ ...valid, email: "not-an-email" }));
    expect(res.details?.email?.[0]).toBe("Please enter a valid email address");
    expect(state.inserted).toHaveLength(0);
  });

  it("TC-U32 password boundary: 5 chars rejected, 6 chars accepted", async () => {
    const r5 = await registerUser(null, form({ ...valid, password: "12345" }));
    expect(r5.details?.password?.[0]).toBe("Password must be at least 6 characters");
    const r6 = await registerUser(null, form({ ...valid, password: "123456" }));
    expect(r6.success).toBe(true);
  });

  it("TC-U33 rejects a 1-character name", async () => {
    const res = await registerUser(null, form({ ...valid, name: "S" }));
    expect(res.details?.name?.[0]).toBe("Name must be at least 2 characters");
  });

  it("TC-U34 rejects an email that is already registered", async () => {
    state.existing = [{ id: "1", email: valid.email }];
    const res = await registerUser(null, form(valid));
    expect(res.error).toBe("Email is already registered");
    expect(state.inserted).toHaveLength(0);
  });

  it("TC-U35 returns a friendly error when the database is down", async () => {
    state.fail = true;
    const res = await registerUser(null, form(valid));
    expect(res.error).toBe("Something went wrong. Please try again.");
  });
});

import { hasRole } from "../../utils/roleUtils";

describe("hasRole", () => {
  it("returns true for allowed role", () => {
    expect(hasRole({ role: "admin" }, ["admin", "teacher"])).toBe(true);
  });
  it("returns false for disallowed role", () => {
    expect(hasRole({ role: "student" }, ["admin", "teacher"])).toBe(false);
  });
  it("returns false if user has no role", () => {
    expect(hasRole({}, ["admin"])).toBe(false);
  });
});

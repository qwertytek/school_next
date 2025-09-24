import { withAuthorization } from "../auth-utils";

describe("withAuthorization", () => {
  it("returns 401 if no session", async () => {
    const handler = jest.fn();
    const req = {};
    // Mock getServerSession to return null
    jest.mock("next-auth", () => ({ getServerSession: () => null }));
    const result = await withAuthorization(handler, ["admin"])(req);
    expect(result.status).toBe(401);
  });
  // Add more tests for 403 and success cases as needed
});

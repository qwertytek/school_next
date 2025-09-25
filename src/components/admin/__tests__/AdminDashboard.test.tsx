import { render, screen, waitFor } from "@testing-library/react";
import { SessionProvider } from "next-auth/react";
import AdminDashboard from "../AdminDashboard";

global.fetch = jest.fn();

const mockStats = {
  userCount: 10,
  courseCount: 5,
  subscriptionCount: 3,
};

describe("AdminDashboard", () => {
  beforeEach(() => {
    (fetch as jest.Mock).mockClear();
  });

  it("renders statistics", async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({ ok: true, json: async () => mockStats });
    render(
      <SessionProvider session={{ user: { role: "ADMIN" }, expires: "1" }}>
        <AdminDashboard />
      </SessionProvider>
    );
    expect(screen.getByText(/Loading dashboard/i)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText("10")).toBeInTheDocument());
    expect(screen.getByText("5")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("shows error on fetch failure", async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({ ok: false });
    render(
      <SessionProvider session={{ user: { role: "ADMIN" }, expires: "1" }}>
        <AdminDashboard />
      </SessionProvider>
    );
    await waitFor(() => expect(screen.getByText(/Failed to fetch statistics/i)).toBeInTheDocument());
  });
});

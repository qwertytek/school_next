import { render, screen, waitFor } from "@testing-library/react";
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
    render(<AdminDashboard />);
    expect(screen.getByText(/Loading statistics/i)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText("10")).toBeInTheDocument());
    expect(screen.getByText("5")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("shows error on fetch failure", async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({ ok: false });
    render(<AdminDashboard />);
    await waitFor(() => expect(screen.getByText(/Failed to fetch statistics/i)).toBeInTheDocument());
  });
});

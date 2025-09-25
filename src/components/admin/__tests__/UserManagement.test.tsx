import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { SessionProvider } from "next-auth/react";
import UserManagement from "../UserManagement";

// Mock fetch
global.fetch = jest.fn();

const mockUsers = [
  { id: "1", name: "Alice", email: "alice@example.com", role: "STUDENT" },
  { id: "2", name: "Bob", email: "bob@example.com", role: "TEACHER" },
];

describe("UserManagement", () => {
  beforeEach(() => {
    (fetch as jest.Mock).mockClear();
  });

  it("renders users and allows role change", async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({ ok: true, json: async () => ({ users: mockUsers }) }) // GET users
      .mockResolvedValueOnce({ ok: true, json: async () => ({ ...mockUsers[0], role: "ADMIN" }) }); // PATCH role

    render(
      <SessionProvider session={{ user: { id: "admin-user", role: "ADMIN" } as any, expires: "1" }}>
        <UserManagement />
      </SessionProvider>
    );
    expect(screen.getByText(/Loading users/i)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText("Alice")).toBeInTheDocument());
    expect(screen.getByText("Bob")).toBeInTheDocument();

    const select = screen.getAllByRole("combobox")[0];
    fireEvent.change(select, { target: { value: "ADMIN" } });
    await waitFor(() => expect(select).toHaveValue("ADMIN"));
  });

  it("shows error on fetch failure", async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({ ok: false });
    render(
      <SessionProvider session={{ user: { id: "admin-user", role: "ADMIN" } as any, expires: "1" }}>
        <UserManagement />
      </SessionProvider>
    );
    await waitFor(() => expect(screen.getByText(/Failed to fetch users/i)).toBeInTheDocument());
  });

  it("shows error on role update failure", async () => {
    (fetch as jest.Mock)
      .mockResolvedValueOnce({ ok: true, json: async () => ({ users: mockUsers }) }) // GET users
      .mockResolvedValueOnce({ ok: false, json: async () => ({ error: "Failed to update role" }) }); // PATCH role

    render(
      <SessionProvider session={{ user: { id: "admin-user", role: "ADMIN" } as any, expires: "1" }}>
        <UserManagement />
      </SessionProvider>
    );
    await waitFor(() => expect(screen.getByText("Alice")).toBeInTheDocument());
    const select = screen.getAllByRole("combobox")[0];
    fireEvent.change(select, { target: { value: "ADMIN" } });
    await waitFor(() => {
      const errors = screen.getAllByText(/Failed to update role/i);
      expect(errors.length).toBeGreaterThan(0);
    });
  });
});

import { render, screen } from "@testing-library/react";
import ProtectedAdminRoute from "../ProtectedAdminRoute";
import { useSession } from "next-auth/react";

jest.mock("next-auth/react");
jest.mock("next/navigation", () => ({
  useRouter: () => ({ replace: jest.fn() }),
}));

const mockUseSession = useSession as jest.Mock;

describe("ProtectedAdminRoute", () => {
  it("renders children for admin", () => {
    mockUseSession.mockReturnValue({ data: { user: { role: "ADMIN" } }, status: "authenticated" });
    render(
      <ProtectedAdminRoute>
        <div>Admin Content</div>
      </ProtectedAdminRoute>
    );
    expect(screen.getByText("Admin Content")).toBeInTheDocument();
  });

  it("shows loading for loading state", () => {
    mockUseSession.mockReturnValue({ data: null, status: "loading" });
    render(
      <ProtectedAdminRoute>
        <div>Admin Content</div>
      </ProtectedAdminRoute>
    );
    expect(screen.getByText(/Loading/i)).toBeInTheDocument();
  });

  it("redirects non-admin users", () => {
    mockUseSession.mockReturnValue({ data: { user: { role: "STUDENT" } }, status: "authenticated" });
    render(
      <ProtectedAdminRoute>
        <div>Admin Content</div>
      </ProtectedAdminRoute>
    );
    expect(screen.getByText(/Loading/i)).toBeInTheDocument();
  });
});

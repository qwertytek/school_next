import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import BillingPortalButton from "../BillingPortalButton";
import { navigateTo } from "../../../lib/navigation";
jest.mock("../../../lib/navigation", () => ({
  navigateTo: jest.fn(),
}));

const mockFetch = jest.fn();
global.fetch = mockFetch;

describe("BillingPortalButton", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("redirects to billing portal on success", async () => {
  const navMock = require("../../../lib/navigation");
    mockFetch.mockResolvedValueOnce({
      json: async () => ({ url: "https://stripe.com/portal" }),
      ok: true,
    });
    render(<BillingPortalButton />);
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => {
  expect(navMock.navigateTo).toHaveBeenCalledWith("https://stripe.com/portal");
    });
  jest.clearAllMocks();
  });
  it("does not redirect if no url returned", async () => {
  const navMock = require("../../../lib/navigation");
    mockFetch.mockResolvedValueOnce({
      json: async () => ({ error: "No portal URL" }),
      ok: false,
    });
    render(<BillingPortalButton />);
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => {
  expect(navMock.navigateTo).not.toHaveBeenCalled();
      expect(screen.getByText(/no portal url/i)).toBeInTheDocument();
    });
  jest.clearAllMocks();
  });

  it("shows error if API fails", async () => {
    mockFetch.mockResolvedValueOnce({
      json: async () => ({ error: "Portal error" }),
      ok: false,
    });
    render(<BillingPortalButton />);
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => {
      expect(screen.getByText(/portal error/i)).toBeInTheDocument();
    });
  });
});

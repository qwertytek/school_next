import React from "react";
import { render, screen, waitFor, act } from "@testing-library/react";
import SubscriptionStatus from "../SubscriptionStatus";

const mockFetch = jest.fn();
global.fetch = mockFetch;

describe("SubscriptionStatus", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("shows loading initially", () => {
    render(<SubscriptionStatus courseId="course_1" />);
    expect(screen.getByText(/checking subscription/i)).toBeInTheDocument();
  });

  it("shows subscribed if active", async () => {
    mockFetch.mockResolvedValueOnce({
      json: async () => ({ active: true }),
      ok: true,
    });
    await act(async () => {
      render(<SubscriptionStatus courseId="course_1" />);
    });
    await waitFor(() => {
      expect(screen.getByText(/subscribed/i)).toBeInTheDocument();
    });
  });

  it("shows not subscribed if inactive", async () => {
    mockFetch.mockResolvedValueOnce({
      json: async () => ({ active: false }),
      ok: true,
    });
    await act(async () => {
      render(<SubscriptionStatus courseId="course_1" />);
    });
    await waitFor(() => {
      expect(screen.getByText(/not subscribed/i)).toBeInTheDocument();
    });
  });

  it("shows error if API fails", async () => {
    mockFetch.mockResolvedValueOnce({
      json: async () => ({ error: "API error" }),
      ok: false,
    });
    await act(async () => {
      render(<SubscriptionStatus courseId="course_1" />);
    });
    await waitFor(() => {
      expect(screen.getByText(/api error/i)).toBeInTheDocument();
    });
  });
});

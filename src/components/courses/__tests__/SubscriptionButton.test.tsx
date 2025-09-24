import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import SubscriptionButton from "../SubscriptionButton";
import { navigateTo } from "../../../lib/navigation";
jest.mock("../../../lib/navigation", () => ({
  navigateTo: jest.fn(),
}));
import "@testing-library/jest-dom";

// Mock fetch
const mockFetch = jest.fn();
global.fetch = mockFetch;

const defaultProps = {
  courseId: "course_123",
  userId: "user_456",
  priceId: "price_789",
  successUrl: "https://example.com/success",
  cancelUrl: "https://example.com/cancel",
};

describe("SubscriptionButton", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders button and handles loading state", async () => {
    mockFetch.mockResolvedValueOnce({
      json: async () => ({ url: "https://stripe.com/checkout" }),
    });
    render(<SubscriptionButton {...defaultProps} />);
    const button = screen.getByRole("button", { name: /subscribe/i });
    expect(button).toBeInTheDocument();
    fireEvent.click(button);
    await waitFor(() => expect(button).toBeDisabled());
    await waitFor(() => expect(mockFetch).toHaveBeenCalled());
  });

  it("redirects to Stripe on success", async () => {
  const navMock = require("../../../lib/navigation");
    mockFetch.mockResolvedValueOnce({
      json: async () => ({ url: "https://stripe.com/checkout" }),
    });
    render(<SubscriptionButton {...defaultProps} />);
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => {
  expect(navMock.navigateTo).toHaveBeenCalledWith("https://stripe.com/checkout");
    });
  jest.clearAllMocks();
  });
  it("does not redirect if no url returned", async () => {
  const navMock = require("../../../lib/navigation");
    mockFetch.mockResolvedValueOnce({
      json: async () => ({ error: "No URL" }),
    });
    render(<SubscriptionButton {...defaultProps} />);
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => {
  expect(navMock.navigateTo).not.toHaveBeenCalled();
      expect(screen.getByText(/no url/i)).toBeInTheDocument();
    });
  jest.clearAllMocks();
  });

  it("shows error if API returns error", async () => {
    mockFetch.mockResolvedValueOnce({
      json: async () => ({ error: "Session error" }),
    });
    render(<SubscriptionButton {...defaultProps} />);
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => {
      expect(screen.getByText(/session error/i)).toBeInTheDocument();
    });
  });

  it("shows error if fetch throws", async () => {
    mockFetch.mockRejectedValueOnce(new Error("Network error"));
    render(<SubscriptionButton {...defaultProps} />);
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => {
      expect(screen.getByText(/network error/i)).toBeInTheDocument();
    });
  });
});

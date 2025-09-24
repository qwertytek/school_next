import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import CancelSubscriptionButton from "../CancelSubscriptionButton";

const mockFetch = jest.fn();
global.fetch = mockFetch;

describe("CancelSubscriptionButton", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders and cancels subscription", async () => {
    mockFetch.mockResolvedValueOnce({
      json: async () => ({ success: true }),
      ok: true,
    });
    render(<CancelSubscriptionButton courseId="course_1" />);
    const button = screen.getByRole("button");
    fireEvent.click(button);
    await waitFor(() => {
      expect(button).toHaveTextContent(/cancelled/i);
    });
  });

  it("shows error if API fails", async () => {
    mockFetch.mockResolvedValueOnce({
      json: async () => ({ error: "Cancel error" }),
      ok: false,
    });
    render(<CancelSubscriptionButton courseId="course_1" />);
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => {
      expect(screen.getByText(/cancel error/i)).toBeInTheDocument();
    });
  });
});

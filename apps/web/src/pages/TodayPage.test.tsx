import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../lib/api";
import { TodayPage } from "./TodayPage";

describe("TodayPage", () => {
  beforeEach(() => {
    localStorage.setItem("psiruk_user_id", "user-1");
    localStorage.setItem("psiruk_session_token", "token-1");
    sessionStorage.setItem(
      "psiruk_calibration_context",
      JSON.stringify({
        storyId: "test-story",
        selectedSymbols: ["Test symbol"],
        tormentorNumber: 8,
        tormentorName: "Doubt",
        mirrorSeed: "seed",
        completedAt: new Date().toISOString(),
      }),
    );
    vi.spyOn(api, "listActions").mockResolvedValue({ actions: [] });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    sessionStorage.clear();
    cleanup();
  });

  it("progresses from calibration step to field reading and coach steps", async () => {
    const user = userEvent.setup();
    vi.spyOn(api, "fieldToday").mockResolvedValue({
      lensMode: "grounded",
      activeNode: 2,
      coherenceState: "stable",
      groundedPattern: "Pattern",
    });

    render(
      <MemoryRouter>
        <TodayPage />
      </MemoryRouter>,
    );

    expect(await screen.findByRole("heading", { name: "1. Calibration" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Continue to field reading" }));

    expect(await screen.findByRole("heading", { name: "2. Field reading" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /field reading/i })).toHaveAttribute("aria-current", "step");

    await user.click(screen.getByRole("button", { name: "Continue to coach" }));
    expect(await screen.findByRole("heading", { name: "3. Coach" })).toBeInTheDocument();
  });

  it("shows fallback mode notice only when backend flags degraded depth", async () => {
    const user = userEvent.setup();
    vi.spyOn(api, "fieldToday").mockResolvedValue({
      lensMode: "grounded",
      activeNode: 2,
      coherenceState: "stable",
      groundedPattern: "Pattern",
    });
    vi.spyOn(api, "coachMessage").mockResolvedValue({
      response: "Grounded response",
      coachMode: "fallback",
      degradedDepth: true,
    });

    render(
      <MemoryRouter>
        <TodayPage />
      </MemoryRouter>,
    );

    await user.click(await screen.findByRole("button", { name: "Continue to field reading" }));
    await user.click(screen.getByRole("button", { name: "Continue to coach" }));
    await user.type(screen.getByRole("textbox", { name: "Coaching message" }), "Need support");
    await user.click(screen.getByRole("button", { name: "Send to coach" }));

    expect(await screen.findByRole("heading", { name: "Coach response" })).toBeInTheDocument();
    expect(screen.getByText("Coach is in resilient safety mode with reduced depth. You can continue, but responses may be brief.")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("does not show degraded notice when fallback mode is active but depth is not degraded", async () => {
    const user = userEvent.setup();
    vi.spyOn(api, "fieldToday").mockResolvedValue({
      lensMode: "grounded",
      activeNode: 2,
      coherenceState: "stable",
      groundedPattern: "Pattern",
    });
    vi.spyOn(api, "coachMessage").mockResolvedValue({
      response: "Grounded response",
      coachMode: "fallback",
      degradedDepth: false,
    });

    render(
      <MemoryRouter>
        <TodayPage />
      </MemoryRouter>,
    );

    await user.click(await screen.findByRole("button", { name: "Continue to field reading" }));
    await user.click(screen.getByRole("button", { name: "Continue to coach" }));
    await user.type(screen.getByRole("textbox", { name: "Coaching message" }), "Need support");
    await user.click(screen.getByRole("button", { name: "Send to coach" }));

    expect(await screen.findByRole("heading", { name: "Coach response" })).toBeInTheDocument();
    expect(screen.queryByText("Coach is in resilient safety mode with reduced depth. You can continue, but responses may be brief.")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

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
    vi.spyOn(api, "listActions").mockResolvedValue({ actions: [] });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    cleanup();
  });

  it("progresses from check-in to field reading and coach steps", async () => {
    const user = userEvent.setup();
    vi.spyOn(api, "checkin").mockResolvedValue({});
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

    expect(await screen.findByRole("heading", { name: "1. Check-in" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Complete check-in" }));

    expect(await screen.findByRole("heading", { name: "2. Field reading" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /field reading/i })).toHaveAttribute("aria-current", "step");

    await user.click(screen.getAllByRole("button", { name: "Continue to coach" })[0]);
    expect(await screen.findByRole("heading", { name: "3. Coach" })).toBeInTheDocument();
  });

  it("shows fallback mode notice when coach responds in resilient mode", async () => {
    const user = userEvent.setup();
    vi.spyOn(api, "checkin").mockResolvedValue({});
    vi.spyOn(api, "fieldToday").mockResolvedValue({
      lensMode: "grounded",
      activeNode: 2,
      coherenceState: "stable",
      groundedPattern: "Pattern",
    });
    vi.spyOn(api, "coachMessage").mockResolvedValue({
      response: "Grounded response",
      coachMode: "fallback",
    });

    render(
      <MemoryRouter>
        <TodayPage />
      </MemoryRouter>,
    );

    await user.click(await screen.findByRole("button", { name: "Complete check-in" }));
    await user.click((await screen.findAllByRole("button", { name: "Continue to coach" }))[0]);
    await user.type(screen.getByRole("textbox", { name: "Coaching message" }), "Need support");
    await user.click(screen.getByRole("button", { name: "Send to coach" }));

    expect(await screen.findByRole("heading", { name: "Coach response" })).toBeInTheDocument();
    expect(
      screen.getByText("Coach is active in resilient safety mode while moderation provider checks recover."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

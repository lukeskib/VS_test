import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { api } from "../lib/api";
import { OnboardingPage } from "./OnboardingPage";

describe("OnboardingPage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    cleanup();
  });

  it("shows legal consent links and blocks submit until required consent is checked", async () => {
    const user = userEvent.setup();
    const onboardingSpy = vi.spyOn(api, "onboarding");

    render(
      <MemoryRouter>
        <OnboardingPage />
      </MemoryRouter>,
    );

    await user.click(screen.getAllByRole("button", { name: "Create account" })[0]);
    expect(screen.getAllByRole("link", { name: "Terms" })[0]).toHaveAttribute("href", "/legal/terms");
    expect(screen.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", "/legal/privacy");
    expect(screen.getByRole("link", { name: "Symbolic Use Disclaimer" })).toHaveAttribute(
      "href",
      "/legal/symbolic-disclaimer",
    );

    const consentCheckbox = screen.getByRole("checkbox", { name: /i accept the terms/i });
    expect(consentCheckbox).toBeRequired();

    await user.type(screen.getByRole("textbox", { name: "Email" }), "user@example.com");
    await user.type(screen.getByLabelText(/Password/), "correct-horse-battery");
    await user.click(screen.getAllByRole("button", { name: "Create account" })[1]);
    expect(onboardingSpy).not.toHaveBeenCalled();

    await user.click(consentCheckbox);
    expect(consentCheckbox).toBeChecked();
  });

  it("starts in sign-in mode and submits returning-user credentials", async () => {
    const user = userEvent.setup();
    const loginSpy = vi.spyOn(api, "login").mockResolvedValue({
      userId: "user-1",
      sessionToken: "session-1",
      progressionState: "observer",
    });

    render(
      <MemoryRouter>
        <OnboardingPage />
      </MemoryRouter>,
    );

    await user.type(screen.getByRole("textbox", { name: "Email" }), "returning@example.com");
    await user.type(screen.getByLabelText("Password"), "correct-horse-battery");
    await user.click(screen.getAllByRole("button", { name: "Sign in" })[1]);

    expect(loginSpy).toHaveBeenCalledWith({
      email: "returning@example.com",
      password: "correct-horse-battery",
    });
  });
});

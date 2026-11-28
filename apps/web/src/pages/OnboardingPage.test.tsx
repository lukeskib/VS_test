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

    expect(screen.getAllByRole("link", { name: "Terms" })[0]).toHaveAttribute("href", "/legal/terms");
    expect(screen.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", "/legal/privacy");
    expect(screen.getByRole("link", { name: "Symbolic Use Disclaimer" })).toHaveAttribute(
      "href",
      "/legal/symbolic-disclaimer",
    );

    const consentCheckbox = screen.getByRole("checkbox", { name: /i accept the terms/i });
    expect(consentCheckbox).toBeRequired();

    await user.type(screen.getByRole("textbox", { name: "Email" }), "user@example.com");
    await user.click(screen.getByRole("button", { name: "Complete onboarding" }));
    expect(onboardingSpy).not.toHaveBeenCalled();

    await user.click(consentCheckbox);
    expect(consentCheckbox).toBeChecked();
  });
});

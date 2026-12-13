import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CampaignForm } from "./campaign-form";

describe("CampaignForm", () => {
  it("shows a transparent local preview without claiming to save", () => {
    render(<CampaignForm />);

    fireEvent.change(screen.getByLabelText(/Campaign name/), {
      target: { value: "Winter launch" },
    });
    fireEvent.change(screen.getByLabelText("Total budget *"), {
      target: { value: "2500" },
    });
    fireEvent.change(screen.getByLabelText("Start date *"), {
      target: { value: "2026-12-20" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Preview campaign" }));

    expect(screen.getByRole("heading", { name: "Winter launch" })).toBeInTheDocument();
    expect(screen.getByText("Preview only · not saved")).toBeInTheDocument();
  });

  it("reports an end date earlier than the start date", () => {
    render(<CampaignForm />);

    fireEvent.change(screen.getByLabelText(/Campaign name/), {
      target: { value: "Winter launch" },
    });
    fireEvent.change(screen.getByLabelText("Total budget *"), {
      target: { value: "2500" },
    });
    fireEvent.change(screen.getByLabelText("Start date *"), {
      target: { value: "2026-12-20" },
    });
    fireEvent.change(screen.getByLabelText(/End date/), {
      target: { value: "2026-12-10" },
    });
    fireEvent.submit(screen.getByRole("button", { name: "Preview campaign" }).closest("form")!);

    expect(screen.getByRole("alert")).toHaveTextContent("End date must be on or after start date");
  });
});

import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CampaignsTable } from "./campaigns-table";

describe("CampaignsTable", () => {
  it("filters campaigns by status", () => {
    render(<CampaignsTable />);

    fireEvent.click(screen.getByRole("button", { name: /Paused/ }));

    const list = screen.getByRole("region", { name: "Campaigns list" });
    expect(within(list).getAllByRole("link", { name: "Retargeting Q4" })).toHaveLength(2);
    expect(within(list).getAllByRole("link", { name: "Spring Refresh" })).toHaveLength(2);
    expect(within(list).queryByRole("link", { name: "Summer Sale" })).not.toBeInTheDocument();
  });

  it("shows an empty state when search has no matches", () => {
    render(<CampaignsTable />);

    fireEvent.change(screen.getByRole("searchbox", { name: "Search campaigns" }), {
      target: { value: "does not exist" },
    });

    expect(screen.getByText("No campaigns found")).toBeInTheDocument();
  });
});

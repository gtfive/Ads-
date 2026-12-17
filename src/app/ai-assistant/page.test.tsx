"use client";

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import AIAssistantPage from "./page";

describe("AI Assistant conversation experience", () => {
  it("starts with a clearly labelled offline preview", () => {
    render(<AIAssistantPage />);

    expect(screen.getByText("Agni Assistant")).toBeInTheDocument();
    expect(screen.getByText("MODEL OFFLINE")).toBeInTheDocument();
    expect(screen.getByText(/not connected to a live AI model/i)).toBeInTheDocument();
  });

  it("creates a new conversation and generates a local workflow preview", () => {
    render(<AIAssistantPage />);

    fireEvent.click(screen.getByRole("button", { name: /new chat/i }));
    const composer = screen.getByRole("textbox", { name: /message to agni assistant/i });
    fireEvent.change(composer, { target: { value: "Plan my launch" } });
    fireEvent.keyDown(composer, { key: "Enter", code: "Enter", charCode: 13 });

    expect(screen.getAllByText("Plan my launch", { exact: true }).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/LOCAL ASK WORKFLOW PREVIEW/).length).toBeGreaterThan(0);
    expect(screen.getByText(/deterministic frontend template/i)).toBeInTheDocument();
  });

  it("does not send an empty message", () => {
    render(<AIAssistantPage />);

    expect(screen.getByRole("button", { name: /send/i })).toBeDisabled();
  });

  it("exposes citation disclosure state accessibly", () => {
    render(<AIAssistantPage />);

    const citations = screen.getByRole("button", { name: /view sample citations/i });
    expect(citations).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(citations);
    expect(screen.getByRole("button", { name: /hide sample citations/i })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(/not sources used to generate the local preview/i)).toBeInTheDocument();
  });
});

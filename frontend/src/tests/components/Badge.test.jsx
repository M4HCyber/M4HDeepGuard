import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Badge } from "../../components/ui/Badge";

describe("Badge", () => {
  it("renders children", () => {
    render(<Badge>authentic</Badge>);
    expect(screen.getByText("authentic")).toBeInTheDocument();
  });

  it("applies the safe variant class for authentic verdicts", () => {
    render(<Badge variant="safe">authentic</Badge>);
    expect(screen.getByText("authentic").className).toMatch(/safe/);
  });

  it("applies the danger variant class for deepfake verdicts", () => {
    render(<Badge variant="danger">deepfake</Badge>);
    expect(screen.getByText("deepfake").className).toMatch(/danger/);
  });
});

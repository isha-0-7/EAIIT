import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

import { StatTrend } from "@/components/data-display/stat-trend";
import { RangeCalendar } from "@/components/data-entry/range-calendar";

const VALUE = { from: "2026-02-10", to: "2026-03-05" };
const day = (name: string) => screen.getByRole("button", { name });

it("chooses a range with two clicks, in either order", async () => {
  const onChange = vi.fn();
  render(<RangeCalendar value={VALUE} onChange={onChange} />);
  expect(day("10 Feb 2026").closest("td")).toHaveAttribute("aria-selected", "true");

  await userEvent.click(day("20 Feb 2026"));
  expect(onChange).not.toHaveBeenCalled();
  expect(screen.getByText(/From 20 Feb 2026/)).toBeInTheDocument();
  await userEvent.click(day("12 Feb 2026"));
  expect(onChange).toHaveBeenCalledWith({ from: "2026-02-12", to: "2026-02-20" });
});

it("works with the keyboard, across months", async () => {
  const onChange = vi.fn();
  render(<RangeCalendar value={VALUE} onChange={onChange} />);
  day("10 Feb 2026").focus();
  await userEvent.keyboard("{ArrowRight}{Enter}{PageDown}{PageDown}{ArrowDown}");
  expect(day("18 Apr 2026")).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  expect(onChange).toHaveBeenCalledWith({ from: "2026-02-11", to: "2026-04-18" });
});

it("offers nothing after the last allowed day", () => {
  render(<RangeCalendar value={VALUE} max="2026-03-08" onChange={vi.fn()} />);
  expect(day("8 Mar 2026")).toBeEnabled();
  expect(day("9 Mar 2026")).toBeDisabled();
  expect(day("Next month")).toBeDisabled();
});

it("says how a number changed, and when there is nothing to compare", () => {
  const { rerender } = render(<StatTrend points={[4, 5, 7]} better="up" />);
  expect(screen.getByText("+3 in 30 days")).toHaveClass("text-success");
  rerender(<StatTrend points={[4, 5, 7]} better="down" />);
  expect(screen.getByText("+3 in 30 days")).toHaveClass("text-critical");
  rerender(<StatTrend points={[5, 4, 5]} />);
  expect(screen.getByText("Same as 30 days ago")).toBeInTheDocument();
  rerender(<StatTrend points={[null, 4]} />);
  expect(screen.getByText("No trend yet")).toBeInTheDocument();
});

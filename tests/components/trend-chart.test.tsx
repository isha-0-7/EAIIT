import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";

import { TrendChart } from "@/components/data-display/trend-chart";

const chart = (
  <TrendChart
    kind="line"
    title="Trend"
    data={[{ month: "2026-01", assigned: 4, completed: 1 }]}
    xKey="month"
    series={[
      { key: "assigned", label: "Assigned", color: "chart-2" },
      { key: "completed", label: "Completed", color: "chart-1" },
    ]}
    formatX={String}
  />
);

it("shows only the series that is selected in the legend, and all of them after a second click", async () => {
  render(chart);
  const assigned = screen.getByRole("button", { name: "Assigned" });
  expect(screen.getByRole("columnheader", { name: "Completed" })).toBeInTheDocument();

  await userEvent.click(assigned);
  expect(assigned).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("columnheader", { name: "Assigned" })).toBeInTheDocument();
  expect(screen.queryByRole("columnheader", { name: "Completed" })).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Completed" }));
  expect(screen.queryByRole("columnheader", { name: "Assigned" })).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Completed" }));
  expect(screen.getAllByRole("columnheader")).toHaveLength(3);
});

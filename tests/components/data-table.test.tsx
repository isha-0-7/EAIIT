import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

import { DataTable, type DataColumn } from "@/components/data-display/data-table";

interface Row {
  id: string;
  name: string;
  team: string;
}

const columns: DataColumn<Row>[] = [
  { id: "name", header: "Name", cell: (row) => row.name, sortKey: "name", isTitle: true },
  { id: "team", header: "Team", cell: (row) => row.team },
];
const rows = [
  { id: "1", name: "Asha", team: "Risk" },
  { id: "2", name: "Dev", team: "Audit" },
];

function setup(count: number) {
  const props = { onSortChange: vi.fn(), onPageChange: vi.fn(), onPageSizeChange: vi.fn() };
  render(
    <DataTable
      {...props}
      label="People"
      columns={columns}
      data={{ count, page: 1, pageSize: 10, results: count ? rows : [] }}
      getRowId={(row) => row.id}
      sort="name"
      empty={<p>Nobody yet</p>}
    />,
  );
  return { ...props, user: userEvent.setup() };
}

it("asks the backend to sort and page", async () => {
  const { user, onSortChange, onPageChange } = setup(25);

  await user.click(screen.getByRole("button", { name: /Name/ }));
  expect(onSortChange).toHaveBeenCalledWith("-name");
  await user.click(screen.getByRole("button", { name: /Next/ }));
  expect(onPageChange).toHaveBeenCalledWith(2);
  expect(screen.queryByRole("button", { name: /Team/ })).toBeNull();
});

it("explains an empty list", () => {
  setup(0);
  expect(screen.getByText("Nobody yet")).toBeInTheDocument();
  expect(screen.queryByRole("table")).toBeNull();
});

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { expect, it, vi } from "vitest";

import { NumberField, TextareaField, TextField } from "@/components/data-entry/field";

function Controlled() {
  const [value, setValue] = useState("");
  return <TextField label="Title" value={value} onChange={(event) => setValue(event.target.value)} />;
}

function Uncontrolled({ onSubmit }: { onSubmit: (values: { name: string }) => void }) {
  const { register, handleSubmit } = useForm({ defaultValues: { name: "" } });
  return (
    <form onSubmit={handleSubmit((values) => onSubmit(values))}>
      <TextField label="Name" {...register("name")} />
      <button type="submit">Save</button>
    </form>
  );
}

it("doesn't accept repeated spaces while typing", async () => {
  const user = userEvent.setup();
  render(<Controlled />);
  const input = screen.getByLabelText("Title");

  await user.type(input, "  Cash   handling  ");
  expect(input).toHaveValue("Cash handling ");
  await user.tab();
  expect(input).toHaveValue("Cash handling");
});

it("keeps the cursor in place when it removes a space", async () => {
  const user = userEvent.setup();
  render(<Controlled />);
  const input = screen.getByLabelText<HTMLInputElement>("Title");
  await user.type(input, "Cash handling");

  await user.type(input, " ily", { initialSelectionStart: 4, initialSelectionEnd: 4 });
  expect(input).toHaveValue("Cash ilyhandling");
});

it("gives React Hook Form the cleaned text", async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn();
  render(<Uncontrolled onSubmit={onSubmit} />);

  await user.type(screen.getByLabelText("Name"), " Noor   Khan ");
  await user.click(screen.getByRole("button", { name: "Save" }));
  expect(onSubmit).toHaveBeenCalledWith({ name: "Noor Khan" });
});

it("stops at the limit and says so", async () => {
  const user = userEvent.setup();
  render(<TextareaField label="Notes" hint="What to bring" maxLength={5} />);
  const input = screen.getByLabelText("Notes");
  expect(input).toHaveAccessibleDescription("What to bring");

  await user.type(input, "abcdefgh");
  expect(input).toHaveValue("abcde");
  expect(input).toHaveAccessibleDescription("You've reached the limit of 5 characters");
});

it("marks mandatory fields for everyone", () => {
  render(<TextField label="Title" isRequired />);

  expect(screen.getByRole("textbox", { name: "Title" })).toBeRequired();
  expect(screen.getByText("*")).toBeVisible();
});

function Minutes({ onChange }: { onChange: (value: number) => void }) {
  const [value, setValue] = useState(60);
  return (
    <NumberField
      label="Minutes"
      min={5}
      max={480}
      value={value}
      onChange={(next) => {
        setValue(next);
        onChange(next);
      }}
    />
  );
}

it("lets people type a number that starts below the minimum", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<Minutes onChange={onChange} />);
  const input = screen.getByLabelText("Minutes");

  await user.clear(input);
  await user.type(input, "30");
  expect(input).toHaveValue(30);
  expect(onChange).toHaveBeenLastCalledWith(30);
});

it("moves a number that is out of range to the nearest one", async () => {
  const user = userEvent.setup();
  render(<Minutes onChange={vi.fn()} />);
  const input = screen.getByLabelText("Minutes");

  await user.clear(input);
  await user.type(input, "999");
  expect(input).toHaveAccessibleDescription("Enter a whole number from 5 to 480");
  await user.tab();
  expect(input).toHaveValue(480);
});

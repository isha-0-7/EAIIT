import { useQuery } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { Providers } from "@/app/providers";

function Probe() {
  const { data } = useQuery({
    queryKey: ["probe"],
    queryFn: () => Promise.resolve("ready"),
  });

  return <p>{data}</p>;
}

it("provides a working query client", async () => {
  render(
    <Providers>
      <Probe />
    </Providers>,
  );

  expect(await screen.findByText("ready")).toBeInTheDocument();
});

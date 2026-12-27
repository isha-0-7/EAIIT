import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import { shouldRetry } from "@/lib/api/query-client";
import { ApiError } from "@/lib/api/types";

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("NEXT_PUBLIC_API_MODE", "live");
  vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "https://api.test/v1/");
});

describe("apiRequest", () => {
  it("builds the URL and returns data validated by the schema", async () => {
    fetchMock.mockResolvedValue(Response.json({ id: 1 }));

    const result = await apiRequest("/items", {
      query: { tag: ["a", "b"], page: 2, search: undefined },
      schema: z.object({ id: z.number() }),
    });

    expect(result).toEqual({ id: 1 });
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      "https://api.test/v1/items?tag=a&tag=b&page=2",
    );
  });

  it("rejects a response that does not match the schema", async () => {
    fetchMock.mockResolvedValue(Response.json({ id: "one" }));

    await expect(
      apiRequest("/items", { schema: z.object({ id: z.number() }) }),
    ).rejects.toBeInstanceOf(z.ZodError);
  });

  it("sends the body as JSON", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    const result = await apiRequest("/items", {
      method: "POST",
      body: { name: "x" },
    });

    const init = fetchMock.mock.calls[0]?.[1];
    expect(result).toBeUndefined();
    expect(init?.body).toBe('{"name":"x"}');
    expect(new Headers(init?.headers).get("content-type")).toBe(
      "application/json",
    );
  });

  it("throws ApiError with the status and body", async () => {
    fetchMock.mockResolvedValue(
      Response.json({ detail: "Not found" }, { status: 404 }),
    );

    await expect(apiRequest("/items/1")).rejects.toMatchObject({
      name: "ApiError",
      status: 404,
      body: { detail: "Not found" },
    });
  });

  it("explains a missing base URL", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "");

    await expect(apiRequest("/items")).rejects.toThrow(
      "NEXT_PUBLIC_API_BASE_URL is not set",
    );
  });
});

describe("shouldRetry", () => {
  it("retries server and network errors twice, never client errors", () => {
    expect(shouldRetry(0, new ApiError(404, null))).toBe(false);
    expect(shouldRetry(1, new ApiError(503, null))).toBe(true);
    expect(shouldRetry(1, new TypeError("Failed to fetch"))).toBe(true);
    expect(shouldRetry(2, new ApiError(503, null))).toBe(false);
  });
});

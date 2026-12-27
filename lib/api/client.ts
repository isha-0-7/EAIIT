import { z } from "zod";

import {
  ApiError,
  type ApiRequestOptions,
  type QueryParams,
  type ValidatedApiRequestOptions,
} from "./types";

/** The mock backend runs unless a real one is switched on. */
const isLive = () => process.env.NEXT_PUBLIC_API_MODE === "live";

async function send(url: string, init: RequestInit): Promise<Response> {
  if (isLive()) return fetch(url, init);

  // Loaded on demand, so a live build never downloads the demo data.
  const { mockFetch } = await import("./mock");

  return mockFetch(url, init);
}

function getBaseUrl(): string {
  if (!isLive()) return "";

  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

  if (!baseUrl) {
    throw new Error(
      "NEXT_PUBLIC_API_BASE_URL is not set. Copy .env.example to .env.local.",
    );
  }

  return baseUrl.replace(/\/+$/, "");
}

function buildUrl(path: string, query: QueryParams = {}): string {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item !== null && item !== undefined) {
        params.append(key, String(item));
      }
    }
  }

  const search = params.toString();
  const url = `${getBaseUrl()}/${path.replace(/^\/+/, "")}`;

  return search ? `${url}?${search}` : url;
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();

  if (!text) {
    return undefined;
  }

  const isJson = response.headers.get("content-type")?.includes("json");

  return isJson ? (JSON.parse(text) as unknown) : text;
}

/**
 * The only place the application calls `fetch` for its API.
 *
 * Pass a Zod `schema` to validate the response and get a typed result.
 * Without one the result is `unknown`.
 */
export async function apiRequest<TSchema extends z.ZodType>(
  path: string,
  options: ValidatedApiRequestOptions<TSchema>,
): Promise<z.output<TSchema>>;
export async function apiRequest(
  path: string,
  options?: ApiRequestOptions,
): Promise<unknown>;
export async function apiRequest(
  path: string,
  options: ApiRequestOptions & { schema?: z.ZodType } = {},
): Promise<unknown> {
  const { method = "GET", query, body, signal, schema } = options;
  const headers = new Headers(options.headers);
  const init: RequestInit = { method, headers };

  if (!headers.has("accept")) {
    headers.set("accept", "application/json");
  }

  if (signal) {
    init.signal = signal;
  }

  if (body instanceof FormData) {
    init.body = body;
  } else if (body !== undefined) {
    headers.set("content-type", "application/json");
    init.body = JSON.stringify(body);
  }

  const response = await send(buildUrl(path, query), init);
  const data = await readBody(response);

  if (!response.ok) {
    throw new ApiError(response.status, data);
  }

  return schema ? schema.parse(data) : data;
}

/** Resolves an uploaded file to a URL that the browser can load. */
export async function getAssetUrl(id: string): Promise<string> {
  const asset = await apiRequest(`/assets/${encodeURIComponent(id)}`, {
    schema: z.object({ url: z.string() }),
  });
  if (isLive()) return asset.url;

  const { getFileUrl } = await import("./mock/files");

  return getFileUrl(id);
}

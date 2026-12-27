import type { z } from "zod";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type QueryParamValue = string | number | boolean | null | undefined;

export type QueryParams = Record<
  string,
  QueryParamValue | readonly QueryParamValue[]
>;

export interface ApiRequestOptions {
  method?: HttpMethod;
  /** Null and undefined values are omitted; arrays become repeated keys. */
  query?: QueryParams;
  /** Serialized as JSON, except FormData, which is sent as is. */
  body?: unknown;
  headers?: HeadersInit;
  signal?: AbortSignal;
}

export interface ValidatedApiRequestOptions<
  TSchema extends z.ZodType,
> extends ApiRequestOptions {
  /** Validates the response body and determines the return type. */
  schema: TSchema;
}

/** Thrown for every non-2xx response. */
export class ApiError extends Error {
  override readonly name = "ApiError";

  constructor(
    readonly status: number,
    readonly body: unknown,
  ) {
    super(`API request failed with status ${status}`);
  }
}

/** Turns any thrown value into a message that can be shown to people. */
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    const { body } = error;
    if (typeof body === "object" && body && "detail" in body) {
      return String(body.detail);
    }
  }

  return "Something went wrong. Check your connection and try again.";
}

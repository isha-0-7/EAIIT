import { ZodError } from "zod";

import "./handlers";

import { saveFile } from "./files";
import { dispatch, HttpError, type MockRequest } from "./router";
import { loadDb, saveDb } from "./store";

const MIN_DELAY_MS = 120;
const MAX_DELAY_MS = 380;

function delay(): Promise<void> {
  if (process.env.NODE_ENV === "test") return Promise.resolve();
  const time = MIN_DELAY_MS + Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS);

  return new Promise((resolve) => setTimeout(resolve, time));
}

function isPlainText(file: File): boolean {
  return /\.(txt|md|markdown)$/i.test(file.name);
}

/**
 * Stands in for the Django backend. It takes the same request that `fetch`
 * would and returns a real `Response`, so callers can't tell the difference.
 */
export async function mockFetch(
  url: string,
  init: RequestInit,
): Promise<Response> {
  await delay();
  init.signal?.throwIfAborted();

  const { pathname, searchParams } = new URL(url, "http://mock.local");
  const form = init.body instanceof FormData ? init.body : null;
  const entry = form?.get("file");
  const file = entry instanceof File ? entry : null;

  const request: MockRequest = {
    method: init.method ?? "GET",
    path: pathname,
    query: searchParams,
    body: form
      ? Object.fromEntries([...form].filter(([key]) => key !== "file"))
      : typeof init.body === "string"
        ? (JSON.parse(init.body) as unknown)
        : null,
    file,
    fileText: file && isPlainText(file) ? await file.text() : null,
  };

  // No awaits between load and save, so requests can't overwrite each other.
  const db = loadDb();
  try {
    const result = dispatch(db, request);
    saveDb(db);

    if (file && isAsset(result)) await saveFile(result.id, file);

    return result === undefined
      ? new Response(null, { status: 204 })
      : Response.json(result);
  } catch (error) {
    if (error instanceof HttpError) {
      // Keeps the audit record of a denied request.
      saveDb(db);
      return Response.json({ detail: error.detail }, { status: error.status });
    }
    if (error instanceof ZodError) {
      return Response.json(
        { detail: error.issues[0]?.message ?? "Check what you entered." },
        { status: 422 },
      );
    }
    if (error instanceof DOMException && error.name === "QuotaExceededError") {
      return Response.json(
        { detail: "This browser's demo storage is full. Reset the demo data." },
        { status: 507 },
      );
    }
    throw error;
  }
}

function isAsset(value: unknown): value is { id: string } {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    String(value.id).startsWith("ast_")
  );
}

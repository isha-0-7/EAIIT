import { mockFetch } from "@/lib/api/mock";
import type { Role } from "@/lib/auth/role-guards";

interface Reply<T> {
  status: number;
  data: T;
}

/** Calls the mock backend directly, without going through the interface. */
export async function call<T = Record<string, unknown>>(
  method: string,
  path: string,
  body?: unknown,
): Promise<Reply<T>> {
  const response = await mockFetch(path, {
    method,
    ...(body !== undefined && {
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),
  });
  const text = await response.text();

  return {
    status: response.status,
    data: (text ? JSON.parse(text) : undefined) as T,
  };
}

export async function signInAs(role: Role): Promise<void> {
  const { status } = await call("POST", "/demo/switch", { role });
  if (status !== 200) throw new Error(`Could not sign in as ${role}`);
}

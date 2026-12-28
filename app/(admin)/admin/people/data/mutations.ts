"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { peopleQueries } from "@/features/users/queries";
import { personSchema } from "@/features/users/types";
import { apiRequest } from "@/lib/api/client";
import type { InviteUserInput } from "@/lib/validations/user";

interface UserChange {
  id: string;
  role?: InviteUserInput["role"];
  managerId?: string | null;
  reviewerId?: string | null;
  status?: "active" | "deactivated";
}

const path = (id: string) => `/users/${encodeURIComponent(id)}`;

function useRefresh() {
  const queryClient = useQueryClient();

  return () =>
    Promise.all(
      [peopleQueries.all(), ["dashboard"], ["emails"], ["organization"], ["report"]].map((queryKey) =>
        queryClient.invalidateQueries({ queryKey }),
      ),
    );
}

export function useInviteUser() {
  return useMutation({
    mutationFn: (body: InviteUserInput) =>
      apiRequest("/users/invite", { method: "POST", body, schema: personSchema }),
    onSuccess: useRefresh(),
  });
}

export function useResendInvite() {
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest(`${path(id)}/resend-invite`, { method: "POST", schema: personSchema }),
    onSuccess: useRefresh(),
  });
}

export function useUpdateUser() {
  return useMutation({
    mutationFn: ({ id, ...body }: UserChange) =>
      apiRequest(path(id), { method: "PATCH", body, schema: personSchema }),
    onSuccess: useRefresh(),
  });
}

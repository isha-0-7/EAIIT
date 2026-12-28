"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { customTemplatesQuery } from "@/features/certificates/queries";
import { apiRequest } from "@/lib/api/client";
import { customTemplateSchema, type TemplateInput } from "@/lib/validations/templates";

const PATH = "/certificate-templates";
const pathOf = (id: string) => `${PATH}/${encodeURIComponent(id)}`;

function useRefresh() {
  const queryClient = useQueryClient();

  return () => queryClient.invalidateQueries({ queryKey: customTemplatesQuery.queryKey });
}

/** Without an `id`, this creates a template. */
export function useSaveTemplate() {
  return useMutation({
    mutationFn: ({ id, input }: { id: string | null; input: TemplateInput }) =>
      apiRequest(id ? pathOf(id) : PATH, { method: id ? "PUT" : "POST", body: input, schema: customTemplateSchema }),
    onSuccess: useRefresh(),
  });
}

export function useSetDefaultTemplate() {
  return useMutation({
    mutationFn: ({ id, isDefault }: { id: string; isDefault: boolean }) =>
      apiRequest(`${pathOf(id)}/default`, { method: "POST", body: { isDefault }, schema: customTemplateSchema }),
    onSuccess: useRefresh(),
  });
}

export function useDeleteTemplate() {
  return useMutation({
    mutationFn: async (id: string) => {
      await apiRequest(pathOf(id), { method: "DELETE" });
    },
    onSuccess: useRefresh(),
  });
}

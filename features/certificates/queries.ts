import { queryOptions, useQuery } from "@tanstack/react-query";
import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import { customTemplateSchema } from "@/lib/validations/templates";

export const customTemplatesQuery = queryOptions({
  queryKey: ["certificate-templates"],
  queryFn: ({ signal }) => apiRequest("/certificate-templates", { schema: z.array(customTemplateSchema), signal }),
});

/** The organization's own certificate templates. */
export const useCustomTemplates = () => useQuery(customTemplatesQuery);

import { useQuery } from "@tanstack/react-query";
import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import { earnedCertificateSchema, verificationSchema } from "@/lib/validations/learning";

export function useCertificates() {
  return useQuery({
    queryKey: ["certificates"],
    queryFn: ({ signal }) => apiRequest("/certificates", { schema: z.array(earnedCertificateSchema), signal }),
    staleTime: 0,
  });
}

/** Public: works without signing in. */
export function useVerification(code: string) {
  return useQuery({
    queryKey: ["verification", code],
    queryFn: ({ signal }) => apiRequest(`/certificates/verify/${encodeURIComponent(code)}`, { schema: verificationSchema, signal }),
    enabled: code !== "",
    retry: false,
  });
}

"use client";

import { useMutation, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { getErrorMessage } from "@/lib/api/types";
import { ROLE_HOME } from "@/lib/auth/role-guards";
import type { Session } from "@/lib/auth/session";
import { toAvatarImage } from "@/lib/utils/avatar-image";

import { resetDemo, saveAvatar, setAiOutage, signOut, switchDemoRole } from "./api";
import { demoQuery, peopleQueries, sessionQuery } from "./queries";

/** Drops the previous person's data, so it can never be shown to the next. */
export function startSession(queryClient: QueryClient, session: Session | null) {
  queryClient.removeQueries({
    predicate: ({ queryKey }) => queryKey[0] !== "session" && queryKey[0] !== "demo",
  });
  queryClient.setQueryData(sessionQuery.queryKey, session);
}

export function useSignOut() {
  return useMutation({
    mutationFn: signOut,
    // A full page load clears everything the previous person had open.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    onSuccess: () => window.location.assign("/sign-in"),
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

/** Crops and saves the person's own picture. Null removes it. */
export function useSaveAvatar() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (file: File | null) => saveAvatar(file && (await toAvatarImage(file))),
    onSuccess: (session) => {
      queryClient.setQueryData(sessionQuery.queryKey, session);
      void queryClient.invalidateQueries({ queryKey: peopleQueries.all() });
    },
  });
}

export function useSwitchDemoRole() {
  return useMutation({
    mutationFn: switchDemoRole,
    onSuccess: ({ roles }) => {
      const role = roles[0];
      if (role) window.location.assign(ROLE_HOME[role]);
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useAiOutage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: setAiOutage,
    onSuccess: (state) => queryClient.setQueryData(demoQuery.queryKey, state),
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useResetDemo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: resetDemo,
    onSuccess: async () => {
      await queryClient.resetQueries();
      toast.success("Demo data reset");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

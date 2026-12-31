"use client";

import { useMutation } from "@tanstack/react-query";

import { signUpMember, signUpOrganization } from "./api";

export const useSignUpOrganization = () => useMutation({ mutationFn: signUpOrganization });
export const useSignUpMember = () => useMutation({ mutationFn: signUpMember });

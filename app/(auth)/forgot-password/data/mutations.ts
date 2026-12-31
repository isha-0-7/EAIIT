"use client";

import { useMutation } from "@tanstack/react-query";

import { requestReset } from "./api";

export const useRequestReset = () => useMutation({ mutationFn: requestReset });

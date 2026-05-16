"use client";

import { useQuery } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/axios/axios-instance";
import type { MeResponse, MeApiResponse } from "@/types/user";

export function useMe() {
  return useQuery<MeResponse>({
    queryKey: ["users", "me"],
    queryFn: async () => {
      const response = await axiosInstance.get<MeApiResponse>("/v1/users/me");
      return response.data.data;
    },
    staleTime: 60_000,
    retry: (failureCount, error: unknown) => {
      const axiosError = error as { response?: { status?: number } };
      if (axiosError?.response?.status === 401) return false;
      return failureCount < 2;
    },
  });
}

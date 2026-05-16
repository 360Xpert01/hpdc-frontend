"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/axios/axios-instance";
import type {
  Application,
  ApplicationListResponse,
  ApplicationListParams,
  CreateApplicationPayload,
  ApplicationDetailResponse,
} from "@/types/application";

export function useMyApplications(params: ApplicationListParams = {}) {
  const { page = 1, limit = 20 } = params;
  const queryParams = new URLSearchParams();
  queryParams.set("page", String(page));
  queryParams.set("limit", String(limit));

  return useQuery<Application[]>({
    queryKey: ["applications", "my", params],
    queryFn: async () => {
      const response = await axiosInstance.get<ApplicationListResponse>(
        `/v1/application/my?${queryParams.toString()}`
      );
      return response.data.data;
    },
    staleTime: 30_000,
  });
}

export function useApplicationStats(applications: Application[] | undefined) {
  const total = applications?.length ?? 0;
  const active =
    applications?.filter(
      (a) => !["certificate_issued", "rejected"].includes(a.stage)
    ).length ?? 0;

  return { total, active };
}

export function useCreateApplication() {
  const queryClient = useQueryClient();
  return useMutation<Application, Error, CreateApplicationPayload>({
    mutationFn: async (payload) => {
      const response = await axiosInstance.post<ApplicationDetailResponse>(
        "/v1/application",
        payload
      );
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications", "my"] });
    },
  });
}

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/axios/axios-instance";
import type {
  Application,
  ApplicationListResponse,
  ApplicationStage,
} from "@/types/application";

export interface AdminApplicationsListParams {
  page?: number;
  limit?: number;
  stage?: ApplicationStage | "all";
  q?: string;
}

export function useAdminApplicationsList(params: AdminApplicationsListParams = {}) {
  const { page = 1, limit = 20, stage, q } = params;
  const queryParams = new URLSearchParams();
  queryParams.set("page", String(page));
  queryParams.set("limit", String(limit));
  if (stage && stage !== "all") queryParams.set("stage", stage);
  if (q) queryParams.set("q", q);

  return useQuery<ApplicationListResponse>({
    queryKey: ["admin", "applications", params],
    queryFn: async () => {
      const response = await axiosInstance.get<ApplicationListResponse>(
        `/v1/application?${queryParams.toString()}`
      );
      return response.data;
    },
    staleTime: 30_000,
  });
}

export interface UpdateApplicationStagePayload {
  stage: ApplicationStage;
  stageNotes?: string;
}

export function useUpdateApplicationStage() {
  const queryClient = useQueryClient();
  return useMutation<
    Application,
    Error,
    { applicationId: number; payload: UpdateApplicationStagePayload }
  >({
    mutationFn: async ({ applicationId, payload }) => {
      const response = await axiosInstance.patch<{ success: boolean; data: Application }>(
        `/v1/application/${applicationId}/stage`,
        payload
      );
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "applications"] });
    },
  });
}

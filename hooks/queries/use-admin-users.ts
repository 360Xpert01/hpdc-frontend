import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/axios/axios-instance";
import type { MeResponse } from "@/types/user";

export interface AdminUsersListParams {
  page?: number;
  limit?: number;
  q?: string;
}

export interface AdminUsersListResponse {
  success: boolean;
  data: MeResponse[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export function useAdminUsersList(params: AdminUsersListParams = {}) {
  const { page = 1, limit = 20, q } = params;
  const queryParams = new URLSearchParams();
  queryParams.set("page", String(page));
  queryParams.set("limit", String(limit));
  if (q) queryParams.set("q", q);

  return useQuery<AdminUsersListResponse>({
    queryKey: ["admin", "users", params],
    queryFn: async () => {
      const response = await axiosInstance.get<AdminUsersListResponse>(
        `/v1/users?${queryParams.toString()}`
      );
      return response.data;
    },
    staleTime: 30_000,
  });
}

export interface UpdateUserRolePayload {
  role: "admin" | "company";
}

export function useUpdateUserRole() {
  const queryClient = useQueryClient();
  return useMutation<MeResponse, Error, { userId: number; payload: UpdateUserRolePayload }>({
    mutationFn: async ({ userId, payload }) => {
      const response = await axiosInstance.patch<{ success: boolean; data: MeResponse }>(
        `/v1/users/${userId}/role`,
        payload
      );
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    },
  });
}

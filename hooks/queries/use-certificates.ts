import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "@/lib/axios/axios-instance";
import type {
  Certificate,
  CertificateListResponse,
  CertificateDetailResponse,
  CertificateStatsResponse,
  CertificateListParams,
} from "@/types/certificate";

export interface CreateCertificatePayload {
  status?: "valid" | "expired" | "suspended";
  company_name: string;
  site_name: string;
  location: string;
  issue_date: string;
  expiry_date: string;
  certification_body: string;
  scheme_owner?: string;
  scope_statement: string;
  verification_message: string;
  company_user_id?: number | null;
}

export interface UpdateCertificatePayload {
  status?: "valid" | "expired" | "suspended";
  company_name?: string;
  site_name?: string;
  location?: string;
  issue_date?: string;
  expiry_date?: string;
  certification_body?: string;
  scope_statement?: string;
  verification_message?: string;
  company_user_id?: number | null;
}

export function useCreateCertificate() {
  const queryClient = useQueryClient();
  return useMutation<Certificate, Error, CreateCertificatePayload>({
    mutationFn: async (payload) => {
      const response = await axiosInstance.post<CertificateDetailResponse>(
        "/v1/certificate",
        payload
      );
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["certificate", "list"] });
      queryClient.invalidateQueries({ queryKey: ["certificate", "stats"] });
    },
  });
}

export function useUpdateCertificate(certificateId: string) {
  const queryClient = useQueryClient();
  return useMutation<Certificate, Error, UpdateCertificatePayload>({
    mutationFn: async (payload) => {
      const response = await axiosInstance.patch<CertificateDetailResponse>(
        `/v1/certificate/${encodeURIComponent(certificateId)}`,
        payload
      );
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["certificate", "list"] });
      queryClient.invalidateQueries({ queryKey: ["certificate", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["certificate", "detail", certificateId] });
    },
  });
}

export function useCertificateList(params: CertificateListParams = {}) {
  const { page = 1, limit = 20, q, status, country, from, to } = params;

  const queryParams = new URLSearchParams();
  queryParams.set("page", String(page));
  queryParams.set("limit", String(limit));
  if (q) queryParams.set("q", q);
  if (status) queryParams.set("status", status);
  if (country) queryParams.set("country", country);
  if (from) queryParams.set("from", from);
  if (to) queryParams.set("to", to);

  return useQuery<CertificateListResponse>({
    queryKey: ["certificate", "list", params],
    queryFn: async () => {
      const response = await axiosInstance.get<CertificateListResponse>(
        `/v1/certificate?${queryParams.toString()}`
      );
      return response.data;
    },
    staleTime: 30_000,
  });
}

export function useCertificate(certificateId: string) {
  return useQuery<Certificate>({
    queryKey: ["certificate", "detail", certificateId],
    queryFn: async () => {
      const response = await axiosInstance.get<CertificateDetailResponse>(
        `/v1/certificate/${encodeURIComponent(certificateId)}`
      );
      return response.data.data;
    },
    enabled: Boolean(certificateId),
    staleTime: 60_000,
    retry: (failureCount, error: unknown) => {
      const axiosError = error as { response?: { status?: number } };
      if (
        axiosError?.response?.status === 404 ||
        axiosError?.response?.status === 400
      ) {
        return false;
      }
      return failureCount < 2;
    },
  });
}

export function useCertificateStats() {
  return useQuery<CertificateStatsResponse["data"]>({
    queryKey: ["certificate", "stats"],
    queryFn: async () => {
      const response = await axiosInstance.get<CertificateStatsResponse>(
        "/v1/certificate/stats/summary"
      );
      return response.data.data;
    },
    staleTime: 60_000,
  });
}

export function useMyCertificates() {
  return useQuery<Certificate[]>({
    queryKey: ["certificate", "my"],
    queryFn: async () => {
      const response = await axiosInstance.get<CertificateListResponse>(
        "/v1/users/me/certificates"
      );
      return response.data.data ?? [];
    },
    staleTime: 60_000,
  });
}

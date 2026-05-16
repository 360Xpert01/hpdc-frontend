export interface Certificate {
  id: number;
  certificateId: string;
  status: "valid" | "expired" | "suspended";
  companyName: string;
  siteName: string;
  location: string;
  issueDate: string;
  expiryDate: string;
  certificationBody: string;
  schemeOwner: string;
  scopeStatement: string;
  verificationMessage: string;
  companyUserId: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface CertificateListResponse {
  success: boolean;
  data: Certificate[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CertificateDetailResponse {
  success: boolean;
  data: Certificate;
}

export interface CertificateStatsResponse {
  success: boolean;
  data: {
    total: number;
    valid: number;
    expired: number;
    suspended: number;
  };
}

export interface CertificateListParams {
  page?: number;
  limit?: number;
  q?: string;
  status?: string;
  country?: string;
  from?: string;
  to?: string;
}

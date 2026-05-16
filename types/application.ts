export type ApplicationStage =
  | "submitted"
  | "under_review"
  | "assessment_scheduled"
  | "assessment_done"
  | "approved"
  | "certificate_issued"
  | "rejected";

export interface Application {
  id: number;
  application_number: string;
  user_id: number;
  company_name: string;
  contact_name: string;
  email: string;
  phone: string;
  sector: string;
  site_name: string;
  site_location: string;
  notes: string | null;
  stage: ApplicationStage;
  stage_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApplicationListResponse {
  success: boolean;
  data: Application[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApplicationDetailResponse {
  success: boolean;
  data: Application;
}

export interface CreateApplicationPayload {
  company_name: string;
  contact_name: string;
  email: string;
  phone: string;
  sector: string;
  site_name: string;
  site_location: string;
  notes?: string;
}

export interface ApplicationListParams {
  page?: number;
  limit?: number;
  stage?: ApplicationStage;
}

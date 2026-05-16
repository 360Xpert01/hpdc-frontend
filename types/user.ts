export interface MeResponse {
  id: number;
  email: string;
  role: "admin" | "company";
  account_type: "company" | "individual";
  company_name: string | null;
  contact_person_name: string | null;
  phone: string | null;
  country: string | null;
  sector: string | null;
  job_title: string | null;
  reason_for_esg: string | null;
  company_registration_number: string | null;
  number_of_employees: string | null;
  website: string | null;
  onboarding_completed: boolean;
  email_verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MeApiResponse {
  success: boolean;
  data: MeResponse;
}

export interface OnboardingPayload {
  sector?: string;
  country?: string;
  phone?: string;
  company_name?: string;
  company_registration_number?: string;
  number_of_employees?: string;
  website?: string;
  contact_person_name?: string;
  job_title?: string;
  reason_for_esg?: string;
}

export type UserRole = "patient" | "doctor" | "admin";

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: "bearer";
  user: User;
}

export interface LoginInput { email: string; password: string; }
export interface RegisterInput {
  email: string; password: string; full_name: string; role: UserRole;
}

export interface Vital {
  id: string; patient_id: string;
  blood_pressure?: string; heart_rate?: number;
  temperature?: number; oxygen_saturation?: number;
  weight_kg?: number; recorded_at: string;
}

export interface Symptom {
  id: string; patient_id: string; description: string;
  duration_days?: number;
  severity?: "mild" | "moderate" | "severe";
  reported_at: string;
}

export type TriageLevel = "emergency" | "urgent" | "routine";

export interface Citation {
  source: string; page?: number; snippet: string;
}

export interface TriageResult {
  id: string; patient_id: string;
  triage_level: TriageLevel;
  possible_conditions: string[];
  red_flags: string[];
  next_steps: string[];
  confidence: number;
  citations: Citation[];
  disclaimer: string;
  created_at: string;
}
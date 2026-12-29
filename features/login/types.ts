/**
 * Contract types for the login module. Mirrors docs/prd.md → Feature 1.
 */

export type UserRole = 'admin' | 'supervisor';

export interface AuthUser {
  id: string;
  name: string;
  role: UserRole;
  schoolId: string;
  isOnboarded: boolean;
}

export interface LoginRequest {
  phone: string;
  password: string;
}

export interface SignupRequest {
  phone: string;
  password: string;
  confirmPassword: string;
}

export interface AuthSession {
  token: string;
  user: AuthUser;
}

export interface ForgotPasswordRequest {
  phone: string;
}

export interface VerifyCodeRequest {
  phone: string;
  code: string;
}

export interface VerifyCodeResponse {
  resetToken: string;
  expiresIn: number;
}

export interface ResetPasswordRequest {
  phone: string;
  code: string;
  newPassword: string;
  confirmPassword: string;
}

export interface BuildingInput {
  name: string;
  code: string;
  floors: number;
  classroomsCount: number;
  totalAreaSqm: number;
}

export type RoomType = 'classroom' | 'lab' | 'office' | 'facility';

export interface RoomInput {
  name: string;
  type: RoomType;
  buildingId: string;
  floor: number;
  maxCapacity: number;
  areaSqm: number;
  equipment: string[];
}

export type GateType = 'main' | 'emergency' | 'service';

export interface GateInput {
  name: string;
  type: GateType;
  coordinates: string;
  supervisor: string;
}

export interface AssemblyPointInput {
  name: string;
  location: string;
  capacity: number;
}

export interface SchoolOnboardingRequest {
  buildings: BuildingInput[];
  rooms: RoomInput[];
  gates: GateInput[];
  assemblyPoints: AssemblyPointInput[];
}

/** Envelope returned by every MSW auth endpoint. */
export interface ApiEnvelope<T> {
  data: T;
}

/** Error envelope: { error: { code, message, fieldErrors } } */
export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    fieldErrors?: Record<string, string>;
  };
}

/** Fixed demo account (workflow.md §3.1). */
export const DEMO_CREDENTIALS = {
  phone: '01000000000',
  password: 'demo1234',
} as const;

/** Frontend-side rate limit: failed attempts before a temporary lock. */
export const MAX_FAILED_ATTEMPTS = 5;
export const LOCK_DURATION_SECONDS = 60;

/** Countdown before the OTP can be resent, in seconds (Figma shows 01:59). */
export const RESEND_COUNTDOWN_SECONDS = 119;

export const OTP_LENGTH = 6;

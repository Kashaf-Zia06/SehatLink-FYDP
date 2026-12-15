// ─── SehatLink API Service v2 ────────────────────────────────────────────────
export const BASE_URL = 'http://192.168.0.34:5000';

// ─── XHR helpers ─────────────────────────────────────────────────────────────

function xhrRequest<T>(
  method: 'GET' | 'POST' | 'DELETE' | 'PATCH',
  url: string,
  body?: object | FormData,
  token?: string | null,
  isFormData?: boolean,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url, true);
    xhr.timeout = 15000;
    xhr.setRequestHeader('Accept', 'application/json');
    xhr.setRequestHeader('x-client-type', 'mobile');
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    if (body && !isFormData) xhr.setRequestHeader('Content-Type', 'application/json');

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(data);
        } else {
          reject({ status: xhr.status, message: data?.message ?? `HTTP ${xhr.status}`, data });
        }
      } catch {
        reject({ status: xhr.status, message: 'Invalid response from server' });
      }
    };
    xhr.onerror = () => reject({ status: 0, message: 'Network error — check WiFi and backend' });
    xhr.ontimeout = () => reject({ status: 0, message: 'Request timeout — backend not responding' });

    if (body) {
      xhr.send(isFormData ? (body as FormData) : JSON.stringify(body));
    } else {
      xhr.send();
    }
  });
}

function buildUrl(path: string, params?: Record<string, string | number | undefined>): string {
  let url = `${BASE_URL}${path}`;
  if (params) {
    const q = Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== null && v !== '')
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
      .join('&');
    if (q) url += `?${q}`;
  }
  return url;
}

async function get<T>(path: string, params?: Record<string, string | number | undefined>, token?: string | null): Promise<T> {
  return xhrRequest<T>('GET', buildUrl(path, params), undefined, token);
}

async function post<T>(path: string, body?: object, token?: string | null): Promise<T> {
  return xhrRequest<T>('POST', buildUrl(path), body, token);
}

async function postForm<T>(path: string, form: FormData, token: string): Promise<T> {
  return xhrRequest<T>('POST', buildUrl(path), form, token, true);
}

async function del<T>(path: string, token: string): Promise<T> {
  return xhrRequest<T>('DELETE', buildUrl(path), undefined, token);
}

// ─── Auth Types ───────────────────────────────────────────────────────────────

export interface PatientUser {
  user_id: number;
  patient_id?: number;
  full_name: string;
  email: string;
  phone: string;
  role: string;
  email_verified_at: string | null;
  phone_verified_at: string | null;
  vault_activated: boolean;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}

export interface AuthResponse {
  success: boolean;
  user: PatientUser;
  access_token: string;
  refresh_token: string;
  expires_in: number;
}

// ─── Auth API ─────────────────────────────────────────────────────────────────

export async function apiRegister(data: {
  full_name: string;
  email: string;
  phone: string;
  password: string;
  confirm_password: string;
  accept_terms: true;
}): Promise<{ success: boolean; message: string; data: { user_id: number; email: string; email_verified: boolean }; resend_after_seconds: number; development_verification_code?: string }> {
  return post('/api/auth/register', data);
}

export async function apiVerifyEmail(data: { email: string; code: string }): Promise<AuthResponse> {
  return post('/api/auth/verify-email', data);
}

export async function apiResendVerification(email: string): Promise<{ success: boolean; message: string; resend_after_seconds: number; development_verification_code?: string }> {
  return post('/api/auth/verify-email/request', { email });
}

export async function apiLogin(data: { email: string; password: string }): Promise<AuthResponse> {
  return post('/api/auth/login', data);
}

export async function apiRefreshToken(refresh_token: string): Promise<AuthResponse> {
  return post('/api/auth/refresh', { refresh_token });
}

export async function apiLogout(token: string): Promise<{ success: boolean }> {
  return post('/api/auth/logout', {}, token);
}

export async function apiMe(token: string): Promise<{ success: boolean; data: PatientUser }> {
  return get('/api/auth/me', undefined, token);
}

export async function apiForgotPassword(email: string): Promise<{ success: boolean; message: string }> {
  return post('/api/auth/forgot-password', { email });
}

export async function apiResetPassword(data: { email: string; code: string; password: string }): Promise<{ success: boolean; message: string }> {
  return post('/api/auth/reset-password', data);
}

// ─── Medical Vault Types ──────────────────────────────────────────────────────

export interface MedicalRecord {
  record_id: number;
  patient_id: number;
  title: string;
  category: string | null;
  record_date: string | null;
  file_name: string | null;
  file_type: string | null;
  file_size_bytes: number | null;
  storage_status: string | null;
  created_at: string;
  updated_at: string;
}

// ─── Medical Vault API ────────────────────────────────────────────────────────

export async function apiGetRecords(token: string): Promise<{ success: boolean; data: MedicalRecord[] }> {
  return get('/api/records', undefined, token);
}

export async function apiUploadRecord(form: FormData, token: string): Promise<{ success: boolean; message: string; data: MedicalRecord }> {
  return postForm('/api/patient/records/upload', form, token);
}

export async function apiDeleteRecord(recordId: number, token: string): Promise<{ success: boolean }> {
  return del(`/api/records/${recordId}`, token);
}

// ─── Facility Types ───────────────────────────────────────────────────────────

export interface ApiFacility {
  facility_id: string;
  facility_name: string;
  facility_type: string | null;
  ownership: string | null;
  area: string | null;
  city: string | null;
  district: string | null;
  province: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  published_timings: string | null;
  published_emergency: string | null;
  latitude: number | null;
  longitude: number | null;
  verification_status: string | null;
  location_verification: string | null;
  total_departments: number;
  total_specialties: number;
  total_services: number;
  total_doctors: number;
  distance_km?: number;
}

export interface ApiFacilitiesResponse {
  success: boolean;
  total: number;
  page: number;
  limit: number;
  total_pages: number;
  data: ApiFacility[];
}

export interface ApiNearbyResponse {
  success: boolean;
  radius_km: number;
  total: number;
  data: ApiFacility[];
}

export interface ApiSpecialty {
  specialty_id: number;
  specialty_name: string;
  description: string | null;
  facility_count: number;
}

export interface ApiDoctor {
  doctor_id: number;
  doctor_name: string;
  qualification: string | null;
  experience_years: number | null;
  consultation_fee: number | null;
  opd_days: string | null;
  opd_timings: string | null;
  facility_id: string;
  facility_name: string;
  facility_phone: string | null;
  specialty_id: number | null;
  specialty_name: string | null;
  area: string | null;
}

export interface ApiService {
  service_id: number;
  service_name: string;
  description: string | null;
  facility_count: number;
}

export interface ApiDepartment {
  department_id: number;
  department_name: string;
  description: string | null;
}

export interface ApiOperationalInfo {
  operational_id: number;
  facility_id: string;
  service_id: number | null;
  service_name: string | null;
  operational_status: 'Available' | 'Limited' | 'Under Pressure' | 'Unavailable' | 'Unknown';
  total_capacity: number | null;
  available_capacity: number | null;
  source_url: string | null;
  verification_status: string | null;
  last_updated: string | null;
}

// ─── Facilities API ───────────────────────────────────────────────────────────

export async function fetchFacilities(params?: {
  search?: string; area?: string; facility_type?: string; ownership?: string;
  specialty_id?: number; service_id?: number; page?: number; limit?: number; sort?: string;
}): Promise<ApiFacilitiesResponse> {
  return get<ApiFacilitiesResponse>('/api/facilities', params as Record<string, string | number | undefined>);
}

export async function fetchNearbyFacilities(params: {
  lat: number; lng: number; radius?: number; specialty_id?: number; service_id?: number;
}): Promise<ApiNearbyResponse> {
  return get<ApiNearbyResponse>('/api/facilities/nearby', params as Record<string, string | number | undefined>);
}

export async function fetchFacilityById(id: string): Promise<{ success: boolean; data: ApiFacility }> {
  return get(`/api/facilities/${id}`);
}

export async function fetchFacilitySpecialties(id: string): Promise<{ success: boolean; total: number; data: ApiSpecialty[] }> {
  return get(`/api/facilities/${id}/specialties`);
}

export async function fetchFacilityServices(id: string): Promise<{ success: boolean; total: number; data: ApiService[] }> {
  return get(`/api/facilities/${id}/services`);
}

export async function fetchFacilityDepartments(id: string): Promise<{ success: boolean; total: number; data: ApiDepartment[] }> {
  return get(`/api/facilities/${id}/departments`);
}

export async function fetchFacilityOperationalInfo(id: string): Promise<{ success: boolean; total: number; data: ApiOperationalInfo[] }> {
  return get(`/api/facilities/${id}/operational-info`);
}

export async function fetchDoctors(params?: {
  search?: string; facility_id?: string; specialty_id?: number; page?: number; limit?: number;
}): Promise<{ success: boolean; total: number; page: number; total_pages: number; data: ApiDoctor[] }> {
  return get('/api/doctors', params as Record<string, string | number | undefined>);
}

export async function fetchDoctorById(id: number): Promise<{ success: boolean; data: ApiDoctor & { facility_address: string; facility_website: string | null } }> {
  return get(`/api/doctors/${id}`);
}

export async function fetchSpecialties(): Promise<{ success: boolean; total: number; data: ApiSpecialty[] }> {
  return get('/api/specialties');
}

export async function fetchServices(): Promise<{ success: boolean; total: number; data: ApiService[] }> {
  return get('/api/services');
}

export async function fetchDepartments(): Promise<{ success: boolean; total: number; data: ApiDepartment[] }> {
  return get('/api/departments');
}

export async function fetchDiscoveryFilters(): Promise<{
  success: boolean;
  data: { areas: string[]; facility_types: string[]; ownerships: string[] };
}> {
  return get('/api/discovery-filters');
}

// ─── SehatLink Phase 1 — TypeScript Interfaces ───────────────────────────────
// All data shapes used across the app.
// When the backend is ready, these same interfaces will be used for API
// response types — the UI layer will not need to change.

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  experience: number; // years
  fee: number; // PKR
  availability: string; // e.g. "Mon–Fri, 9:00 AM – 5:00 PM"
  imageInitials: string; // 2-letter fallback avatar, e.g. "AK"
}

export interface Service {
  id: string;
  name: string;
  available: boolean;
  approximateCharges?: string; // e.g. "PKR 3,500 – 5,000"
  timing?: string; // e.g. "Mon–Sat, 8:00 AM – 8:00 PM"
  reportTurnaroundTime?: string; // e.g. "24 hours"
}

export interface Hospital {
  id: string;
  name: string;
  branch: string;
  area: string;
  address: string;
  latitude: number;
  longitude: number;
  contact: string;
  openingHours: string;
  rating: number; // 0.0 – 5.0
  emergencyAvailable: boolean;
  availableBeds: number;
  icuBeds: number;
  lastUpdated: string; // ISO date string — will come from API in future
  services: Service[];
  doctors: Doctor[];
  // Search helper — derived field, not stored; used for category chip matching
  tags: string[];
  // Optional enriched fields — filled only where available from an official source
  website?: string;
  description?: string;
}

// Navigation param types — keep in sync with Expo Router file paths
export type RootStackParamList = {
  index: undefined;
  search: { query: string };
  'hospital/[id]': { id: string };
  'doctor/[id]': { id: string; hospitalId: string };
};

// Used in Search Results to render mixed results (hospitals / doctors)
export type SearchResultType = 'hospital' | 'doctor';

export interface SearchResult {
  type: SearchResultType;
  hospital: Hospital;
  matchedDoctor?: Doctor; // present when type === 'doctor'
}

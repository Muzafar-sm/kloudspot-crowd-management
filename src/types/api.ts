/**
 * Types mirror the Swagger contract at /api-docs plus fields observed on the
 * live staging API (marked "observed"). Times are UTC epoch milliseconds.
 */

export interface ApiErrorBody {
  errorMessage?: string
  message?: string
  error?: string
}

// ---- Auth -----------------------------------------------------------------
export interface LoginRequest {
  email: string
  password: string
}

/** Observed: `{ token }` — a HS256 JWT valid for 1 hour, no cookies set. */
export interface LoginResponse {
  token: string
}

/** Claims observed in the JWT payload. */
export interface TokenClaims {
  sub: string
  email: string
  name?: string
  role?: string
  iat: number
  exp: number
}

// ---- Sites ----------------------------------------------------------------
export type SecurityLevel = 'high' | 'medium' | 'low'

export interface Zone {
  zoneId: string
  name: string
  securityLevel: SecurityLevel
}

export interface Site {
  siteId: string
  name: string
  timezone: string
  country: string
  city: string
  zones: Zone[]
}

// ---- Analytics ------------------------------------------------------------
export interface TimeRangeRequest {
  siteId: string
  fromUtc: number
  toUtc: number
}

export interface FootfallResponse extends TimeRangeRequest {
  /** Count of entry events (not unique visitors). */
  footfall: number
}

export interface DwellResponse extends TimeRangeRequest {
  /** Average dwell in minutes, rounded to 2 decimals. */
  avgDwellMinutes: number
  dwellRecords: number
}

/** Observed shape (Swagger leaves the 200 body undocumented). */
export interface OccupancyBucket {
  utc: number
  /** "dd/MM/yyyy HH:mm:ss" in the site timezone. */
  local: string
  avg: number
}

export interface OccupancyResponse extends TimeRangeRequest {
  timezone: string
  buckets: OccupancyBucket[]
}

/** Observed shape (Swagger leaves the 200 body undocumented). */
export interface DemographicsBucket {
  utc: number
  local: string
  male: number
  female: number
}

export interface DemographicsResponse extends TimeRangeRequest {
  timezone: string
  buckets: DemographicsBucket[]
}

export interface EntryExitRequest extends TimeRangeRequest {
  pageSize: number
  pageNumber: number
}

export interface EntryExitRecord {
  personId: string
  personName: string
  /** Observed on the live API; not in Swagger. */
  gender?: string
  zoneId: string
  zoneName: string
  severity: string
  entryUtc: number
  entryLocal: string
  exitUtc: number | null
  exitLocal: string | null
  dwellMinutes: number | null
}

export interface EntryExitResponse {
  siteId: string
  totalRecords: number
  totalPages: number
  pageNumber: number
  pageSize: number
  records: EntryExitRecord[]
}

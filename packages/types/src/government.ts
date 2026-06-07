/**
 * Government API integration types for Uzbekistan e-Gov services.
 * - MyGov.uz: Single Sign-On (SSO) via OAuth 2.0
 * - E-Imzo: Digital signature service for legal documents
 */

// ── MyGov.uz SSO ────────────────────────────────────────
export interface MyGovOAuthConfig {
  client_id: string;
  client_secret: string;
  redirect_uri: string;
  authorize_url: string;
  token_url: string;
  userinfo_url: string;
  scope: string;
}

export interface MyGovToken {
  access_token: string;
  refresh_token: string;
  token_type: 'Bearer';
  expires_in: number;
  scope: string;
}

export interface MyGovUser {
  /** National citizen ID (PINFL) */
  pinfl: string;
  /** First name */
  first_name: string;
  /** Last name */
  last_name: string;
  /** Middle/patronymic name */
  middle_name: string;
  /** Date of birth (YYYY-MM-DD) */
  birth_date: string;
  /** Gender: 1=male, 2=female */
  gender: 1 | 2;
  /** Phone number (e.g., +998901234567) */
  phone: string;
  /** Email address */
  email: string | null;
  /** Region/oblast code */
  region_code: string;
  /** District code */
  district_code: string;
  /** Full address */
  address: string;
  /** Passport series and number */
  passport_serial: string;
  passport_number: string;
  /** Passport issue date */
  passport_issue_date: string;
  /** Passport expiry date */
  passport_expire_date: string;
  /** Photo URL (if available) */
  photo_url: string | null;
  /** Disability category (I, II, III, or null) */
  disability_category: 'I' | 'II' | 'III' | null;
  /** Disability group */
  disability_group: string | null;
}

// ── E-Imzo Digital Signature ────────────────────────────
export interface EImzoConfig {
  api_url: string;
  api_key: string;
}

export interface EImzoCertificate {
  /** Certificate serial number */
  serial_number: string;
  /** Certificate holder's PINFL */
  pinfl: string;
  /** Holder's full name */
  full_name: string;
  /** Organization name (if organizational cert) */
  organization: string | null;
  /** Certificate valid from */
  valid_from: string;
  /** Certificate valid until */
  valid_until: string;
  /** Whether the certificate is currently valid */
  is_valid: boolean;
}

export interface EImzoSignRequest {
  /** Document hash to sign (SHA-256) */
  document_hash: string;
  /** Document description for the signing UI */
  document_description: string;
  /** Callback URL after signing */
  callback_url: string;
  /** Optional: specific certificate to use */
  certificate_serial?: string;
}

export interface EImzoSignature {
  /** Signature ID */
  id: string;
  /** Document hash that was signed */
  document_hash: string;
  /** PKCS#7 signature in base64 */
  signature_base64: string;
  /** Signing timestamp (ISO 8601) */
  signed_at: string;
  /** Signer's PINFL */
  signer_pinfl: string;
  /** Signer's full name */
  signer_name: string;
  /** Certificate serial used for signing */
  certificate_serial: string;
  /** Verification status */
  is_verified: boolean;
}

export interface EImzoVerifyResult {
  is_valid: boolean;
  signer_name: string;
  signer_pinfl: string;
  certificate_serial: string;
  signed_at: string;
  error?: string;
}

// ── Government Statistics Reporting ─────────────────────
export interface GovStatisticsReport {
  report_type: 'disability_demographics' | 'service_usage' | 'employment_outcomes';
  period_start: string;
  period_end: string;
  data: Record<string, number>;
  generated_at: string;
}

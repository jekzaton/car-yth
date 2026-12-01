import crypto from 'crypto';
import { NextRequest } from 'next/server';

export interface HealthIdTokenResponse {
  status: string;
  message: string;
  data: {
    access_token: string;
    token_type: string;
    expires_in: number;
    expiration_date?: string;
    account_id: string;
  };
}

export interface ProviderIdTokenResponse {
  status: number;
  message: string;
  data: {
    token_type: string;
    expires_in: number;
    access_token: string;
    expiration_date: string;
    account_id: string;
    result: string;
    username: string;
    login_by: string;
  };
}

export interface ProviderIdOrganization {
  business_id?: string;
  position?: string;
  position_type?: string;
  hcode?: string;
  hcode9?: string;
  code9?: string;
  level?: string;
  hname_th?: string;
  hname_eng?: string;
  is_hr_admin?: boolean;
  is_director?: boolean;
}

export interface ProviderIdProfile {
  account_id: string;
  hash_cid: string; // เลขบัตรประชาชนที่ Hash ด้วย SHA-256
  provider_id: string;
  title_th?: string | null;
  special_title_th?: string | null;
  name_th?: string;
  name_eng?: string;
  firstname_th?: string;
  lastname_th?: string;
  email?: string;
  organization?: ProviderIdOrganization[];
}

export class ProviderIdAuthError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode?: number,
  ) {
    super(message);
    this.name = 'ProviderIdAuthError';
  }
}

const FETCH_TIMEOUT_MS = 10_000;

// แปลงเลขบัตรประชาชน 13 หลัก เป็น SHA-256 hex (ตัวพิมพ์เล็ก) เพื่อเทียบกับ hash_cid

export function hashCidSha256(cid: string): string {
  const cleanCid = cid.replace(/\D/g, '');
  return crypto
    .createHash('sha256')
    .update(cleanCid)
    .digest('hex')
    .toLowerCase();
}

// ขั้นที่ 1: สร้าง URL สำหรับ Redirect ไปหน้า Login ของ Health ID

export function buildHealthIdAuthorizeUrl(state: string): string {
  const healthIdUrl = process.env.HEALTH_ID_URL;
  const clientId = process.env.HEALTH_ID_CLIENT_ID;
  const redirectUri = process.env.HEALTH_ID_REDIRECT_URI;

  if (!healthIdUrl || !clientId || !redirectUri) {
    throw new ProviderIdAuthError(
      'ProviderConfigError',
      'Missing Health ID environment variables',
    );
  }

  const url = new URL(`${healthIdUrl.replace(/\/$/, '')}/oauth/redirect`);
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('state', state);

  return url.toString();
}

// ขั้นที่ 2: นำ Authorization Code ไปแลก Health ID Access Token
// POST {HealthID-URL}/api/v1/token (application/x-www-form-urlencoded)

export async function exchangeHealthIdToken(code: string): Promise<string> {
  const healthIdUrl = process.env.HEALTH_ID_URL;
  const clientId = process.env.HEALTH_ID_CLIENT_ID;
  const clientSecret = process.env.HEALTH_ID_CLIENT_SECRET;
  const redirectUri = process.env.HEALTH_ID_REDIRECT_URI;

  if (!healthIdUrl || !clientId || !clientSecret || !redirectUri) {
    throw new ProviderIdAuthError(
      'ProviderConfigError',
      'Missing Health ID token credentials',
    );
  }

  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectUri,
    client_id: clientId,
    client_secret: clientSecret,
  });

  const response = await fetch(
    `${healthIdUrl.replace(/\/$/, '')}/api/v1/token`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body: body.toString(),
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      cache: 'no-store',
    },
  );

  const json = (await response
    .json()
    .catch(() => null)) as HealthIdTokenResponse | null;

  if (!response.ok || !json?.data?.access_token) {
    throw new ProviderIdAuthError(
      'HealthIdTokenFailed',
      `Failed to exchange Health ID token (${response.status})`,
      response.status,
    );
  }

  return json.data.access_token;
}

// ขั้นที่ 3: นำ Health ID Access Token ไปแลก Provider ID Access Token
// POST {Provider-URL}/api/v1/services/token (application/json)

export async function exchangeProviderIdToken(
  healthIdAccessToken: string,
): Promise<string> {
  const providerUrl = process.env.PROVIDER_ID_URL;
  const clientId = process.env.PROVIDER_ID_CLIENT_ID;
  const clientSecret = process.env.PROVIDER_ID_CLIENT_SECRET;

  if (!providerUrl || !clientId || !clientSecret) {
    throw new ProviderIdAuthError(
      'ProviderConfigError',
      'Missing Provider ID credentials',
    );
  }

  const response = await fetch(
    `${providerUrl.replace(/\/$/, '')}/api/v1/services/token`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        client_id: clientId,
        secret_key: clientSecret,
        token_by: 'Health ID',
        token: healthIdAccessToken,
      }),
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      cache: 'no-store',
    },
  );

  const json = (await response.json().catch(() => null)) as
    | ProviderIdTokenResponse
    | { message?: string }
    | null;

  // ตามคู่มือ: หากบุคคลนั้นไม่ได้เป็น Provider จะได้ HTTP 400 ("This user has not provider id")
  if (response.status === 400) {
    throw new ProviderIdAuthError(
      'NotAProvider',
      'บัญชี Health ID นี้ยังไม่ได้ลงทะเบียน Provider ID',
      400,
    );
  }

  if (!response.ok || !json || !('data' in json) || !json.data?.access_token) {
    throw new ProviderIdAuthError(
      'ProviderTokenFailed',
      `Failed to exchange Provider ID token (${response.status})`,
      response.status,
    );
  }

  return json.data.access_token;
}

/**
 * ขั้นที่ 4: ดึงข้อมูลส่วนบุคคลและสังกัดจาก Provider ID
 * GET {Provider-URL}/api/v1/services/profile
 */
export async function fetchProviderIdProfile(
  providerAccessToken: string,
): Promise<ProviderIdProfile> {
  const providerUrl = process.env.PROVIDER_ID_URL;
  const clientId = process.env.PROVIDER_ID_CLIENT_ID;
  const clientSecret = process.env.PROVIDER_ID_CLIENT_SECRET;

  if (!providerUrl || !clientId || !clientSecret) {
    throw new ProviderIdAuthError(
      'ProviderConfigError',
      'Missing Provider ID credentials',
    );
  }

  const url = new URL(
    `${providerUrl.replace(/\/$/, '')}/api/v1/services/profile`,
  );
  // เปิดใช้ parameter เสริมตามคู่มือ (เช่น position_type)
  url.searchParams.set('position_type', '1');

  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${providerAccessToken}`,
      'client-id': clientId,
      'secret-key': clientSecret,
    },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    cache: 'no-store',
  });

  const json = (await response.json().catch(() => null)) as {
    status?: number;
    data?: ProviderIdProfile;
  } | null;

  if (!response.ok || !json?.data?.hash_cid) {
    throw new ProviderIdAuthError(
      'ProviderProfileFailed',
      `Failed to fetch Provider ID profile (${response.status})`,
      response.status,
    );
  }

  return {
    ...json.data,
    hash_cid: json.data.hash_cid.toLowerCase(),
  };
}

/**
 * หา Public Origin จริงของระบบ (ป้องกันการได้ https://0.0.0.0:3000 ภายใน Docker)
 */
export function getPublicOrigin(request: NextRequest): string {
  // 1. ใช้ค่าจาก .env (APP_URL) เป็นหลักถ้ากำหนดไว้ (เช่น https://your-domain.go.th)
  const configuredAppUrl = process.env.APP_URL?.trim();
  if (configuredAppUrl) {
    return configuredAppUrl.replace(/\/$/, '');
  }

  // 2. อ่านจาก Reverse Proxy Headers (Nginx / Cloudflare / Traefik)
  const forwardedHost = request.headers
    .get('x-forwarded-host')
    ?.split(',')[0]
    ?.trim();
  const forwardedProto =
    request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim() || 'https';

  if (forwardedHost && !forwardedHost.startsWith('0.0.0.0')) {
    return `${forwardedProto}://${forwardedHost}`;
  }

  // 3. อ่านจาก Host Header ปกติ (หากไม่ใช่ 0.0.0.0)
  const host = request.headers.get('host')?.trim();
  if (host && !host.startsWith('0.0.0.0')) {
    const proto =
      host.startsWith('localhost') || host.startsWith('127.0.0.1')
        ? 'http'
        : forwardedProto;
    return `${proto}://${host}`;
  }

  return request.nextUrl.origin;
}

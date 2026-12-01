import {
  buildHealthIdAuthorizeUrl,
  getPublicOrigin,
  ProviderIdAuthError,
} from '@/lib/provider-id';
import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';

const OAUTH_STATE_COOKIE = 'provider_id_oauth_state';
const OAUTH_CALLBACK_COOKIE = 'provider_id_callback_url';
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '/ythcar';

/**
 * ตรวจสอบโปรโตคอล HTTPS จาก Environment, Reverse Proxy และ Host
 */
function resolveIsHttps(req: NextRequest): boolean {
  const host = req.headers.get('host') ?? '';
  if (host.startsWith('localhost') || host.startsWith('127.0.0.1')) {
    return false;
  }

  if (process.env.COOKIE_SECURE === 'true') return true;
  if (process.env.COOKIE_SECURE === 'false') return false;

  const requestUrl = new URL(req.url);
  const forwardedProto = req.headers
    .get('x-forwarded-proto')
    ?.split(',')[0]
    ?.trim()
    .toLowerCase();

  return requestUrl.protocol === 'https:' || forwardedProto === 'https';
}

/**
 * ทำความสะอาด callbackUrl ให้เป็น relative path ภายในแอป (เช่น /ythcar/dashboard -> /dashboard)
 */
function normalizeCallbackUrl(rawUrl: string | null): string {
  if (!rawUrl || !rawUrl.startsWith('/') || rawUrl.startsWith('//')) {
    return '';
  }

  if (BASE_PATH && rawUrl === BASE_PATH) {
    return '/';
  }

  if (BASE_PATH && rawUrl.startsWith(`${BASE_PATH}/`)) {
    return rawUrl.slice(BASE_PATH.length) || '/';
  }

  return rawUrl;
}

export async function GET(request: NextRequest) {
  try {
    const state = crypto.randomBytes(24).toString('hex');
    const authorizeUrl = buildHealthIdAuthorizeUrl(state);

    const safeCallbackUrl = normalizeCallbackUrl(
      request.nextUrl.searchParams.get('callbackUrl'),
    );

    const response = NextResponse.redirect(authorizeUrl);
    const isSecure = resolveIsHttps(request);

    response.cookies.set(OAUTH_STATE_COOKIE, state, {
      httpOnly: true,
      secure: isSecure,
      sameSite: 'lax',
      path: '/',
      maxAge: 600, // 10 นาที
    });

    if (safeCallbackUrl) {
      response.cookies.set(OAUTH_CALLBACK_COOKIE, safeCallbackUrl, {
        httpOnly: true,
        secure: isSecure,
        sameSite: 'lax',
        path: '/',
        maxAge: 600,
      });
    }

    return response;
  } catch (error: unknown) {
    console.error('[ProviderID] Authorize redirect error:', error);

    const code =
      error instanceof ProviderIdAuthError ? error.code : 'ProviderAuthFailed';
    const origin = getPublicOrigin(request);
    const signInUrl = new URL(`${BASE_PATH}/signin`, origin);
    signInUrl.searchParams.set('error', code);

    return NextResponse.redirect(signInUrl);
  }
}

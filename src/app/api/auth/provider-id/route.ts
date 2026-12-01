import {
  buildHealthIdAuthorizeUrl,
  ProviderIdAuthError,
} from '@/lib/provider-id';
import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';

const OAUTH_STATE_COOKIE = 'provider_id_oauth_state';
const OAUTH_CALLBACK_COOKIE = 'provider_id_callback_url';

export async function GET(request: NextRequest) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

  try {
    const state = crypto.randomBytes(24).toString('hex');
    const authorizeUrl = buildHealthIdAuthorizeUrl(state);

    const callbackUrl = request.nextUrl.searchParams.get('callbackUrl');
    const safeCallbackUrl =
      callbackUrl &&
      callbackUrl.startsWith('/') &&
      !callbackUrl.startsWith('//')
        ? callbackUrl
        : '';

    const response = NextResponse.redirect(authorizeUrl);
    const isSecure = process.env.NODE_ENV === 'production';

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
  } catch (error) {
    console.error('[ProviderID] Authorize redirect error:', error);
    const code =
      error instanceof ProviderIdAuthError ? error.code : 'ProviderAuthFailed';
    const signInUrl = new URL(`${basePath}/signin`, request.nextUrl.origin);
    signInUrl.searchParams.set('error', code);
    return NextResponse.redirect(signInUrl);
  }
}

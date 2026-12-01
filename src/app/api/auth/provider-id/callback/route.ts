import { sql } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';

import { db } from '@/db';
import { users } from '@/db/schema';
import { createAuthToken } from '@/lib/auth';
import {
  exchangeHealthIdToken,
  exchangeProviderIdToken,
  fetchProviderIdProfile,
  getPublicOrigin,
  ProviderIdAuthError,
} from '@/lib/provider-id';

const OAUTH_STATE_COOKIE = 'provider_id_oauth_state';
const OAUTH_CALLBACK_COOKIE = 'provider_id_callback_url';
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '/ythcar';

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

function buildAppUrl(request: NextRequest, internalPath: string): URL {
  // ใช้ getPublicOrigin(request) แทน request.nextUrl.origin เพื่อป้องกัน https://0.0.0.0:3000 ใน Docker
  const origin = getPublicOrigin(request);
  const cleanInternal = internalPath.startsWith('/')
    ? internalPath
    : `/${internalPath}`;

  // ตัด /ythcar ออกก่อนเผื่อติดมา แล้วประกอบใหม่ให้มี BASE_PATH นำหน้าเสมอ
  const withoutBase =
    cleanInternal.replace(new RegExp(`^${BASE_PATH}(?=/|$)`), '') || '/';
  const fullPath =
    withoutBase === '/' ? BASE_PATH : `${BASE_PATH}${withoutBase}`;

  return new URL(fullPath, origin);
}

function redirectWithError(request: NextRequest, errorCode: string) {
  const signInUrl = buildAppUrl(request, '/signin');
  signInUrl.searchParams.set('error', errorCode);

  const res = NextResponse.redirect(signInUrl);
  res.cookies.delete(OAUTH_STATE_COOKIE);
  res.cookies.delete(OAUTH_CALLBACK_COOKIE);
  return res;
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;

  const code = searchParams.get('code');
  const returnedState = searchParams.get('state');
  const oauthError = searchParams.get('error');

  if (oauthError) {
    return redirectWithError(request, 'ProviderAccessDenied');
  }

  const savedState = request.cookies.get(OAUTH_STATE_COOKIE)?.value;
  const savedCallbackUrl = request.cookies.get(OAUTH_CALLBACK_COOKIE)?.value;

  if (!code || (savedState && returnedState && returnedState !== savedState)) {
    return redirectWithError(request, 'InvalidOAuthState');
  }

  try {
    // 1. แลก Code -> Health ID Token -> Provider ID Token -> ดึง Profile
    const healthIdToken = await exchangeHealthIdToken(code);
    const providerIdToken = await exchangeProviderIdToken(healthIdToken);
    const profile = await fetchProviderIdProfile(providerIdToken);

    // 2. ค้นหาผู้ใช้ในฐานข้อมูลด้วย SHA2(cid, 256)
    const [user] = await db
      .select({
        id: users.id,
        cid: users.cid,
        firstName: users.first_name,
        lastName: users.last_name,
        status: users.status,
        statusLevel: users.statusLevel,
      })
      .from(users)
      .where(sql`LOWER(SHA2(${users.cid}, 256)) = ${profile.hash_cid}`)
      .limit(1);

    if (!user) {
      return redirectWithError(request, 'UserNotRegistered');
    }

    if (user.status !== 'active') {
      return redirectWithError(request, 'AccountSuspended');
    }

    if (!user.cid || user.cid.length !== 13) {
      return redirectWithError(request, 'IncompleteUserAccount');
    }

    // 3. สร้าง JWT Token
    const statusLevel = user.statusLevel ?? 'user';
    const token = await createAuthToken({
      userId: user.id,
      cid: user.cid,
      statusLevel,
      mustChangePassword: false,
    });

    // 4. กำหนด URL ปลายทางที่มี /ythcar นำหน้าเสมอ
    let targetInternalPath =
      statusLevel === 'user' ? '/calendar' : '/dashboard';

    if (
      savedCallbackUrl &&
      savedCallbackUrl.startsWith('/') &&
      !savedCallbackUrl.startsWith('//')
    ) {
      targetInternalPath = savedCallbackUrl;
    }

    const redirectTarget = buildAppUrl(request, targetInternalPath);
    const response = NextResponse.redirect(redirectTarget);

    // 5. บันทึก Cookie 'auth_token'
    response.cookies.set({
      name: 'auth_token',
      value: token,
      httpOnly: true,
      secure: resolveIsHttps(request),
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24,
    });

    response.cookies.delete(OAUTH_STATE_COOKIE);
    response.cookies.delete(OAUTH_CALLBACK_COOKIE);

    return response;
  } catch (error: unknown) {
    console.error('[ProviderID] Callback error:', error);
    const errorCode =
      error instanceof ProviderIdAuthError ? error.code : 'ProviderAuthFailed';
    return redirectWithError(request, errorCode);
  }
}

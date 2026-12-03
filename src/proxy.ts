import { jwtVerify } from 'jose';
import { NextRequest, NextResponse } from 'next/server';

type StatusLevel = 'user' | 'member' | 'admin';

interface AuthTokenPayload {
  userId: number;
  cid: string;
  statusLevel: StatusLevel;
  mustChangePassword: boolean;
}

const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? '/ythcar').replace(
  /\/$/,
  '',
);
const SIGNIN_FULL_PATH = `${BASE_PATH}/signin`;

const authRoutes = ['/signin', '/signup'];
const CHANGE_PASSWORD_ROUTE = '/change-password';

const userAllowedRoutes = ['/bookingCar', '/calendar', '/profile'];

const USER_HOME = '/calendar';
const STAFF_HOME = '/dashboard';

const secret = process.env.JWT_SECRET;

if (!secret) {
  throw new Error('JWT_SECRET is not defined');
}

const secretKey = new TextEncoder().encode(secret);

// ============================================================
// 1. VERIFY JWT
// ============================================================

async function getAuthPayload(
  token?: string,
): Promise<AuthTokenPayload | null> {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secretKey);

    const userId = Number(payload.userId ?? payload.sub);
    const cid = String(payload.cid ?? '');
    const statusLevel = String(payload.statusLevel ?? '');

    const mustChangePassword =
      payload.mustChangePassword === true ||
      payload.mustChangePassword === 'true';

    if (
      !Number.isInteger(userId) ||
      userId <= 0 ||
      cid.length !== 13 ||
      !['user', 'member', 'admin'].includes(statusLevel)
    ) {
      return null;
    }

    return {
      userId,
      cid,
      statusLevel: statusLevel as StatusLevel,
      mustChangePassword,
    };
  } catch {
    return null;
  }
}

// ============================================================
// 2. HELPERS
// ============================================================

function isLocalHost(host: string): boolean {
  return (
    host === 'localhost' ||
    host.startsWith('localhost:') ||
    host === '127.0.0.1' ||
    host.startsWith('127.0.0.1:') ||
    host === '[::1]' ||
    host.startsWith('[::1]:')
  );
}

/**
 * หา Public Origin จริงของระบบ:
 * - ถ้าทดสอบบน localhost / 127.0.0.1 ให้ใช้ Origin ของเครื่อง Local เสมอ
 * - ถ้าอยู่บน Docker Production ให้ใช้ APP_URL หรือ Reverse Proxy Headers (ป้องกัน 0.0.0.0:3000)
 */
function getPublicOrigin(request: NextRequest): string {
  const host = request.headers.get('host')?.trim() ?? '';
  const forwardedHost =
    request.headers.get('x-forwarded-host')?.split(',')[0]?.trim() ?? '';

  // 1. กรณีรันทดสอบบนเครื่อง Local (http://localhost:3000)
  if (isLocalHost(forwardedHost)) {
    return `http://${forwardedHost}`;
  }
  if (!forwardedHost && isLocalHost(host)) {
    return `http://${host}`;
  }

  // 2. ใช้ค่าจาก .env (APP_URL) สำหรับ Production
  const configuredAppUrl = process.env.APP_URL?.trim();
  if (configuredAppUrl) {
    return configuredAppUrl.replace(/\/$/, '');
  }

  // 3. อ่านจาก Reverse Proxy Headers (Nginx / Cloudflare / Traefik)
  const forwardedProto =
    request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim() || 'https';

  if (forwardedHost && !forwardedHost.startsWith('0.0.0.0')) {
    return `${forwardedProto}://${forwardedHost}`;
  }

  if (host && !host.startsWith('0.0.0.0')) {
    return `${forwardedProto}://${host}`;
  }

  return request.nextUrl.origin;
}

/**
 * ตัด /ythcar ด้านหน้าออกให้เป็น Path ภายในแอปเสมอ (เช่น /ythcar/dashboard -> /dashboard)
 */
function normalizePathname(rawPathname: string): string {
  if (rawPathname === BASE_PATH || rawPathname === `${BASE_PATH}/`) {
    return '/';
  }
  if (rawPathname.startsWith(`${BASE_PATH}/`)) {
    return rawPathname.slice(BASE_PATH.length);
  }
  return rawPathname;
}

function matchesRoute(pathname: string, routes: string[]): boolean {
  return routes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

function getHomePath(statusLevel: StatusLevel): string {
  return statusLevel === 'user' ? USER_HOME : STAFF_HOME;
}

/**
 * สร้าง URL สำหรับ Redirect ภายในโปรเจกต์โดยใช้ Origin ที่เหมาะสมและมี /ythcar นำหน้าเสมอ
 */
function redirectInternal(request: NextRequest, internalPath: string) {
  const origin = getPublicOrigin(request);
  const cleanInternal = internalPath.startsWith('/')
    ? internalPath
    : `/${internalPath}`;
  const fullPath =
    cleanInternal === '/' ? BASE_PATH : `${BASE_PATH}${cleanInternal}`;

  return NextResponse.redirect(new URL(fullPath, origin));
}

/**
 * ส่งไปหน้า /ythcar/signin พร้อมลบ Cookie เก่าที่หมดอายุ
 */
function redirectToSignin(request: NextRequest, deleteCookie = false) {
  const origin = getPublicOrigin(request);
  const signinUrl = new URL(SIGNIN_FULL_PATH, origin);

  const internalPath = normalizePathname(request.nextUrl.pathname);
  const { search } = request.nextUrl;

  if (!matchesRoute(internalPath, authRoutes)) {
    signinUrl.searchParams.set(
      'callbackUrl',
      `${BASE_PATH}${internalPath}${search}`,
    );
  }

  const response = NextResponse.redirect(signinUrl);

  if (deleteCookie) {
    response.cookies.delete({ name: 'auth_token', path: '/' });
    response.cookies.delete({ name: 'auth_token', path: BASE_PATH });
  }

  return response;
}

// ============================================================
// 3. PROXY HANDLER
// ============================================================

export async function proxy(request: NextRequest) {
  const rawPathname = request.nextUrl.pathname;
  const pathname = normalizePathname(rawPathname);

  // ข้ามไฟล์ Static, รูปภาพ และ API Routes (ให้ API จัดการ 401 เอง)
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/images/') ||
    pathname.startsWith('/_next/') ||
    pathname === '/favicon.ico'
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get('auth_token')?.value;
  const authUser = await getAuthPayload(token);

  const isAuthRoute = matchesRoute(pathname, authRoutes);
  const isChangePasswordRoute =
    pathname === CHANGE_PASSWORD_ROUTE ||
    pathname.startsWith(`${CHANGE_PASSWORD_ROUTE}/`);

  // ==========================================================
  // กรณีที่ 1: ยังไม่ได้ Login หรือ Session หมดอายุ
  // ==========================================================
  if (!authUser) {
    if (isAuthRoute && !token) {
      return NextResponse.next();
    }

    return redirectToSignin(request, Boolean(token));
  }

  // ==========================================================
  // กรณีที่ 2: Login แล้ว ห้ามเข้าหน้า /ythcar/signin หรือ /ythcar/signup
  // ==========================================================
  if (isAuthRoute) {
    return redirectInternal(request, getHomePath(authUser.statusLevel));
  }

  // ==========================================================
  // กรณีที่ 3: บังคับเปลี่ยนรหัสผ่าน
  // ==========================================================
  if (authUser.mustChangePassword) {
    if (isChangePasswordRoute) {
      return NextResponse.next();
    }
    return redirectInternal(request, CHANGE_PASSWORD_ROUTE);
  }

  // ==========================================================
  // กรณีที่ 4: เปลี่ยนรหัสผ่านแล้ว ห้ามกลับเข้าหน้าเปลี่ยนรหัสผ่าน
  // ==========================================================
  if (isChangePasswordRoute) {
    return redirectInternal(request, getHomePath(authUser.statusLevel));
  }

  // ==========================================================
  // กรณีที่ 5: หน้า Unauthorized
  // ==========================================================
  if (pathname === '/unauthorized') {
    return NextResponse.next();
  }

  // ==========================================================
  // กรณีที่ 6: หน้าแรก (/ythcar หรือ /ythcar/)
  // ==========================================================
  if (pathname === '/') {
    return redirectInternal(request, getHomePath(authUser.statusLevel));
  }

  // ==========================================================
  // กรณีที่ 7: สิทธิ์ ADMIN / MEMBER เข้าได้ทุกหน้า
  // ==========================================================
  if (authUser.statusLevel === 'admin' || authUser.statusLevel === 'member') {
    return NextResponse.next();
  }

  // ==========================================================
  // กรณีที่ 8: สิทธิ์ USER ทั่วไป
  // ==========================================================
  if (authUser.statusLevel === 'user') {
    if (matchesRoute(pathname, userAllowedRoutes)) {
      return NextResponse.next();
    }

    if (pathname === STAFF_HOME || pathname.startsWith(`${STAFF_HOME}/`)) {
      return redirectInternal(request, USER_HOME);
    }

    return redirectInternal(request, '/unauthorized');
  }

  return redirectToSignin(request, true);
}

// ============================================================
// MATCHER (รองรับทั้งแบบมี basePath และไม่มี basePath)
// ============================================================

export const config = {
  matcher: ['/((?!api/|_next/static|_next/image|favicon.ico|images/).*)'],
};

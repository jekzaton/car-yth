'use client';

import Input from '@/components/form/input/InputField';
import Label from '@/components/form/Label';
import Button from '@/components/ui/button/Button';
import api from '@/lib/axios';
import axios from 'axios';
import { Eye, EyeOff, Loader2, LogIn, ShieldCheck } from 'lucide-react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '/ythcar';

/**
 * แปลง callbackUrl ให้เป็น relative path ภายในแอปเสมอ (เช่น /ythcar/dashboard -> /dashboard)
 * เพื่อป้องกัน Next.js router.replace() เติม basePath /ythcar ซ้ำเป็น /ythcar/ythcar/...
 */
function sanitizeCallbackUrl(rawUrl: string | null): string | null {
  if (!rawUrl || !rawUrl.startsWith('/') || rawUrl.startsWith('//')) {
    return null;
  }

  if (BASE_PATH && rawUrl === BASE_PATH) {
    return '/';
  }

  if (BASE_PATH && rawUrl.startsWith(`${BASE_PATH}/`)) {
    return rawUrl.slice(BASE_PATH.length) || '/';
  }

  return rawUrl;
}

export default function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [formData, setFormData] = useState({
    cid: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isProviderLoading, setIsProviderLoading] = useState(false);

  const isBusy = isSubmitting || isProviderLoading;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const formatCid = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 13);

    return digits
      .replace(/^(\d{1})(\d)/, '$1-$2')
      .replace(/^(\d{1})-(\d{4})(\d)/, '$1-$2-$3')
      .replace(/^(\d{1})-(\d{4})-(\d{5})(\d)/, '$1-$2-$3-$4')
      .replace(/^(\d{1})-(\d{4})-(\d{5})-(\d{2})(\d)/, '$1-$2-$3-$4-$5');
  };

  const handleCidChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 13);
    setFormData((prev) => ({
      ...prev,
      cid: digits,
    }));
  };

  /**
   * เข้าสู่ระบบผ่าน Provider ID (MOPH OAuth2 / OIDC)
   */
  const handleProviderIdSignIn = () => {
    if (isBusy) return;

    try {
      setIsProviderLoading(true);
      const cleanCallbackUrl = sanitizeCallbackUrl(
        searchParams.get('callbackUrl'),
      );

      const authUrl = new URL(
        `${BASE_PATH}/api/auth/provider-id`,
        window.location.origin,
      );

      if (cleanCallbackUrl) {
        authUrl.searchParams.set('callbackUrl', cleanCallbackUrl);
      }

      window.location.href = authUrl.toString();
    } catch {
      setIsProviderLoading(false);
      toast.error('ไม่สามารถเชื่อมต่อระบบ Provider ID ได้ในขณะนี้');
    }
  };

  /**
   * เข้าสู่ระบบด้วยเลขบัตรประชาชนและรหัสผ่าน
   */
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isBusy) return;

    if (!formData.cid || !formData.password) {
      toast.error('กรุณากรอกเลขบัตรประชาชนและรหัสผ่าน');
      return;
    }

    if (formData.cid.length !== 13) {
      toast.error('กรุณากรอกเลขบัตรประชาชนให้ครบ 13 หลัก');
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await api.post('/api/auth/signin', {
        cid: formData.cid,
        password: formData.password,
      });

      if (response.data.success) {
        toast.success('เข้าสู่ระบบสำเร็จ');

        const mustChangePassword = response.data.mustChangePassword;
        const statusLevel = response.data.user?.statusLevel;
        const cleanCallbackUrl = sanitizeCallbackUrl(
          searchParams.get('callbackUrl'),
        );

        if (mustChangePassword) {
          router.replace('/change-password');
          return;
        }

        if (cleanCallbackUrl && cleanCallbackUrl !== '/signin') {
          router.replace(cleanCallbackUrl);
          return;
        }

        if (statusLevel === 'user') {
          router.replace('/calendar');
          return;
        }

        router.replace('/dashboard');
      }
    } catch (error: unknown) {
      if (axios.isAxiosError<{ message: string }>(error)) {
        toast.error(
          error.response?.data?.message ??
            'เลขบัตรประชาชนหรือรหัสผ่านไม่ถูกต้อง',
        );
      } else {
        toast.error('เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const error = searchParams.get('error');
    if (!error) return;

    const errorMessages: Record<string, string> = {
      ProviderAccessDenied: 'คุณได้ยกเลิกการเข้าสู่ระบบด้วย Provider ID',
      InvalidOAuthState: 'เซสชันการเชื่อมต่อหมดอายุ กรุณาลองใหม่อีกครั้ง',
      NotAProvider:
        'บัญชี Health ID ของคุณยังไม่ได้ลงทะเบียนเป็นบุคลากร (Provider ID)',
      UserNotRegistered:
        'ไม่พบข้อมูลบัญชีของคุณในระบบจองรถ กรุณาติดต่อกลุ่มงานสุขภาพดิจิทัล',
      AccountSuspended: 'บัญชีนี้ถูกระงับการใช้งาน',
      IncompleteUserAccount:
        'ข้อมูลบัญชีผู้ใช้งานไม่สมบูรณ์ กรุณาติดต่อผู้ดูแลระบบ',
      HealthIdTokenFailed: 'ไม่สามารถยืนยันตัวตนกับระบบ Health ID ได้',
      ProviderTokenFailed: 'ไม่สามารถเชื่อมต่อระบบ Provider ID ได้',
      ProviderProfileFailed: 'ไม่สามารถดึงข้อมูลโปรไฟล์จาก Provider ID ได้',
      ProviderConfigError: 'ระบบยังไม่ได้ตั้งค่าการเชื่อมต่อ Provider ID',
      ProviderAuthFailed:
        'เกิดข้อผิดพลาดในการเข้าสู่ระบบด้วย Provider ID กรุณาลองใหม่',
    };

    toast.error(
      errorMessages[error] ?? 'เกิดข้อผิดพลาดในการเข้าสู่ระบบด้วย Provider ID',
    );

    // ล้าง ?error=... ออกจาก URL โดยตัด basePath ออกก่อนส่งเข้า router.replace()
    const cleanUrl = new URL(window.location.href);
    cleanUrl.searchParams.delete('error');
    const relativePath = sanitizeCallbackUrl(cleanUrl.pathname) ?? '/signin';
    router.replace(`${relativePath}${cleanUrl.search}`);
  }, [searchParams, router]);

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-gradient-to-br from-emerald-50/90 via-slate-50 to-sky-50/90 p-4 sm:p-6 dark:from-gray-950 dark:via-gray-900 dark:to-slate-950">
      {/* Decorative Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-emerald-400/20 blur-3xl dark:bg-emerald-500/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-sky-400/20 blur-3xl dark:bg-sky-500/10"
      />

      {/* Main Card */}
      <div className="relative w-full max-w-md rounded-3xl border border-white/80 bg-white/85 p-7 shadow-[0_20px_50px_rgba(8,_112,_184,_0.07)] backdrop-blur-xl sm:p-9 dark:border-gray-800/80 dark:bg-gray-900/80 dark:shadow-2xl">
        {/* Top Accent Bar */}
        <div className="absolute inset-x-10 top-0 h-1 rounded-b-full bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500" />

        {/* Header */}
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-b from-emerald-50 to-white p-2.5 shadow-sm ring-1 ring-emerald-500/15 dark:from-gray-800 dark:to-gray-900 dark:ring-emerald-400/20">
            <Image
              src={`${BASE_PATH}/images/logo/yth_logo.png`}
              alt="โลโก้โรงพยาบาลยางตลาด"
              width={68}
              height={68}
              priority
              unoptimized
              className="object-contain"
            />
          </div>

          <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-500/30">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Yangtalad Hospital
          </div>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
            ระบบจองรถราชการ
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            เข้าสู่ระบบเพื่อจัดการตารางเดินรถและขอใช้บริการ
          </p>
        </div>

        {/* Provider ID SSO Section */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleProviderIdSignIn}
            disabled={isBusy}
            className="group relative flex h-12 w-full items-center justify-center gap-2.5 rounded-xl border border-emerald-200/90 bg-gradient-to-b from-white to-emerald-50/40 px-4 text-sm font-semibold text-gray-800 shadow-[0_2px_8px_-2px_rgba(16,185,129,0.12)] transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400 hover:from-emerald-50/50 hover:to-emerald-100/40 hover:shadow-[0_8px_20px_-4px_rgba(16,185,129,0.22)] focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:ring-offset-2 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 dark:border-emerald-500/30 dark:from-gray-800 dark:to-gray-800/80 dark:text-gray-100 dark:hover:border-emerald-400/60 dark:focus:ring-offset-gray-900"
          >
            {isProviderLoading ? (
              <>
                <Loader2
                  className="h-5 w-5 animate-spin text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <span className="text-emerald-800 dark:text-emerald-300">
                  กำลังเชื่อมต่อ Provider ID...
                </span>
              </>
            ) : (
              <>
                <span className="text-[15px] font-semibold text-gray-700 transition-colors group-hover:text-emerald-950 dark:text-gray-200 dark:group-hover:text-white">
                  เข้าสู่ระบบด้วย
                </span>

                <Image
                  src={`${BASE_PATH}/images/logo/provider-id.png`}
                  alt="Provider ID"
                  width={120}
                  height={36}
                  unoptimized
                  className="h-7 w-auto object-contain transition-transform duration-200 group-hover:scale-105"
                />
              </>
            )}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-center text-xs text-gray-500 dark:text-gray-400">
            <ShieldCheck
              className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            <span>แนะนำสำหรับบุคลากรทางการแพทย์และเจ้าหน้าที่สาธารณสุข</span>
          </p>
        </div>

        {/* Divider */}
        <div className="relative my-6">
          <div
            className="absolute inset-0 flex items-center"
            aria-hidden="true"
          >
            <div className="w-full border-t border-gray-200/80 dark:border-gray-800" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-white/90 px-3 font-medium text-gray-400 dark:bg-gray-900/90 dark:text-gray-500">
              หรือเข้าสู่ระบบด้วยบัญชีภายใน
            </span>
          </div>
        </div>

        {/* Credentials Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* CID */}
          <div>
            <Label htmlFor="cid">
              เลขบัตรประชาชน <span className="text-red-500">*</span>
            </Label>

            <Input
              id="cid"
              name="cid"
              value={formatCid(formData.cid)}
              onChange={handleCidChange}
              placeholder="1-2345-67890-12-3"
              inputMode="numeric"
              autoComplete="username"
              maxLength={17}
              disabled={isBusy}
            />
          </div>

          {/* PASSWORD */}
          <div>
            <Label htmlFor="password">
              รหัสผ่าน <span className="text-red-500">*</span>
            </Label>

            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleChange}
                placeholder="กรอกรหัสผ่านของคุณ"
                autoComplete="current-password"
                className="pr-10"
                disabled={isBusy}
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                disabled={isBusy}
                aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-gray-600 disabled:opacity-50 dark:text-gray-500 dark:hover:text-gray-300"
              >
                {showPassword ? (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* SUBMIT */}
          <div className="pt-1">
            <Button
              type="submit"
              disabled={isBusy}
              className="group relative flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#0B7A43] via-[#0E8F50] to-[#0D9488] px-4 text-[15px] font-semibold tracking-wide text-white shadow-md shadow-emerald-600/20 ring-1 ring-inset ring-white/15 transition-all duration-200 hover:-translate-y-0.5 hover:from-[#096839] hover:via-[#0C7D46] hover:to-[#0F766E] hover:shadow-lg hover:shadow-emerald-600/30 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:ring-offset-2 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 dark:focus:ring-offset-gray-900"
            >
              {/* Subtle Shimmer Effect */}
              <span
                aria-hidden="true"
                className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full"
              />

              {isSubmitting ? (
                <>
                  <Loader2
                    className="h-5 w-5 animate-spin text-white"
                    aria-hidden="true"
                  />
                  <span>กำลังเข้าสู่ระบบ...</span>
                </>
              ) : (
                <>
                  <LogIn
                    className="h-5 w-5 text-white/90 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                  <span>เข้าสู่ระบบ</span>
                </>
              )}
            </Button>
          </div>
        </form>

        {/* Footer Note */}
        <p className="mt-6 text-center text-xs text-gray-400 dark:text-gray-500">
          พบปัญหาการเข้าใช้งาน ติดต่อกลุ่มงานสุขภาพดิจิทัล ต่อ 100
        </p>
      </div>
    </div>
  );
}

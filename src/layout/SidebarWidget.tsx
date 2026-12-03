'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LoaderCircle, LogOut, ShieldCheck } from 'lucide-react';
import { toast } from 'react-toastify';

import api from '@/lib/axios';

type StatusLevel = 'user' | 'member' | 'admin';

interface UserProps {
  id: number;
  firstName: string;
  lastName: string;
  statusLevel: StatusLevel;
}

interface ProfileResponse {
  success?: boolean;
  user?: UserProps;
  data?: UserProps;
}

const roleLabel: Record<StatusLevel, string> = {
  admin: 'ผู้ดูแลระบบ',
  member: 'สมาชิก',
  user: 'ผู้ใช้งาน',
};

export default function SidebarWidget() {
  const router = useRouter();

  const [user, setUser] = useState<UserProps | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let mounted = true;

    const loadProfile = async () => {
      try {
        const response = await api.get<ProfileResponse>('/api/auth/profile');
        if (!mounted) return;

        const profile = response.data.user ?? response.data.data ?? null;
        setUser(profile);
      } catch {
        if (mounted) {
          setUser(null);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    void loadProfile();

    return () => {
      mounted = false;
    };
  }, []);

  const handleLogout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);
      await api.post('/api/auth/logout');
      toast.success('ออกจากระบบสำเร็จ');
      router.replace('/signin');
      router.refresh();
    } catch {
      toast.error('ไม่สามารถออกจากระบบได้');
      setLoggingOut(false);
    }
  };

  const fullName = user
    ? `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim()
    : '';

  const initial = user?.firstName?.trim().charAt(0).toUpperCase() || '?';
  const currentRole = user?.statusLevel ?? null;

  return (
    <div className="w-full">
      <div className="border-border/80 shadow-2xs w-full rounded-2xl border bg-gradient-to-br from-blue-500/[0.06] via-indigo-500/[0.03] to-violet-500/[0.05] p-2.5">
        {/* USER PROFILE ROW */}
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-sm font-extrabold text-white shadow-md shadow-blue-600/20 ring-1 ring-inset ring-white/25">
            {loading ? (
              <div className="h-4 w-4 animate-pulse rounded-full bg-white/30" />
            ) : (
              initial
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h3
              title={fullName}
              className="text-foreground truncate text-xs font-extrabold leading-5 sm:text-sm"
            >
              {loading ? 'กำลังโหลด...' : fullName || 'ไม่พบข้อมูลผู้ใช้'}
            </h3>

            <div className="mt-0.5">
              {loading ? (
                <div className="bg-muted h-5 w-16 animate-pulse rounded-full" />
              ) : (
                <span className="bg-blue-500/12 inline-flex max-w-full items-center gap-1 rounded-full border border-blue-500/25 px-2 py-0.5 text-[10px] font-bold text-blue-800 dark:text-blue-200">
                  <ShieldCheck
                    className="h-3 w-3 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    {currentRole ? roleLabel[currentRole] : '-'}
                  </span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* LOGOUT BUTTON */}
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut || loading}
          className="mt-2.5 flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 text-xs font-bold text-rose-700 transition hover:border-rose-500/40 hover:bg-rose-600 hover:text-white disabled:pointer-events-none disabled:opacity-50 dark:text-rose-300 dark:hover:text-white"
        >
          {loggingOut ? (
            <LoaderCircle className="h-3.5 w-3.5 shrink-0 animate-spin" />
          ) : (
            <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{loggingOut ? 'กำลังออก...' : 'ออกจากระบบ'}</span>
        </button>
      </div>
    </div>
  );
}

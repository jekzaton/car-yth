'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CalendarDays,
  CarFront,
  CheckCircle2,
  Clock3,
  FileText,
  Hash,
  MapPin,
  Phone,
  PhoneCall,
  Route,
  Sparkles,
  UserRound,
  UsersRound,
} from 'lucide-react';

import CarImageCell from './CarImageCell';

import { formatPhone, formatThaiDate, formatTime } from '@/utils/formatters';

import type { CarBookingItem } from '@/types/bookingCarType';
import api from '@/lib/axios';

type BookingDetailProps = {
  bookingId: number;
};

type BookingDetailItem = CarBookingItem & {
  departmentName?: string | null;
  departmentPhone?: string | null;
  driverName?: string | null;
  driverPhone?: string | null;
  listPeople?: string | null;
  carName?: string | null;
  carBrandName?: string | null;
};

export default function BookingDetail({ bookingId }: BookingDetailProps) {
  const router = useRouter();

  const [booking, setBooking] = useState<BookingDetailItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchBooking() {
      try {
        setIsLoading(true);
        setError('');

        const response = await api.get(`/api/car-bookings/${bookingId}`, {
          headers: {
            'Cache-Control': 'no-cache',
          },
        });

        if (!active) return;

        setBooking(response.data?.data ?? null);
      } catch (err) {
        console.error('โหลดรายละเอียดไม่สำเร็จ:', err);

        if (active) {
          setError('ไม่สามารถโหลดรายละเอียดการจองได้');
          setBooking(null);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    if (bookingId) {
      void fetchBooking();
    } else {
      setError('เลขที่การจองไม่ถูกต้อง');
      setIsLoading(false);
    }

    return () => {
      active = false;
    };
  }, [bookingId]);

  if (isLoading) {
    return <BookingDetailSkeleton />;
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-2xl pt-8">
        <div className="via-card to-card overflow-hidden rounded-2xl border border-rose-500/25 bg-gradient-to-br from-rose-500/10 p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600 ring-1 ring-inset ring-rose-500/25 dark:text-rose-400">
            <AlertCircle className="h-7 w-7" aria-hidden="true" />
          </div>
          <p className="text-foreground mt-4 text-base font-bold">
            {error || 'ไม่พบรายการจองรถ'}
          </p>
          <p className="text-muted-foreground mt-1 text-xs">
            กรุณาตรวจสอบเลขที่ใบจองหรือลองใหม่อีกครั้ง
          </p>

          <button
            type="button"
            onClick={() => router.back()}
            className="border-border bg-background text-foreground shadow-2xs mt-6 inline-flex items-center gap-2 rounded-xl border px-5 py-2.5 text-xs font-semibold transition hover:border-emerald-500/40 hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-300"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            กลับหน้าก่อนหน้า
          </button>
        </div>
      </div>
    );
  }

  // ใช้ car_brand จากตาราง cars แทน carBrandSub
  const carTitle =
    booking.carName?.trim() || booking.carBrand?.trim() || 'ไม่ระบุชื่อรถ';

  const brandSubtitle =
    booking.carBrandName?.trim() ||
    (booking.carName?.trim() ? booking.carBrand?.trim() : '') ||
    '';

  const departmentName = booking.departmentName?.trim() || 'ไม่ระบุแผนก';
  const telDep =
    booking.telDep?.trim() || booking.departmentPhone?.trim() || '-';

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 pb-10 pt-5">
      {/* TOP HEADER CARD */}
      <div className="border-border/80 bg-card relative overflow-hidden rounded-2xl border shadow-sm">
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500"
        />

        <div className="bg-gradient-to-r from-emerald-500/[0.07] via-teal-500/[0.03] to-transparent p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3.5">
              <button
                type="button"
                onClick={() => router.back()}
                aria-label="กลับหน้าก่อนหน้า"
                title="กลับหน้าก่อนหน้า"
                className="border-border bg-background text-muted-foreground shadow-2xs flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-all duration-200 hover:-translate-x-0.5 hover:border-emerald-500/40 hover:bg-emerald-500/10 hover:text-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:hover:text-emerald-400"
              >
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </button>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="bg-gradient-to-r from-slate-900 via-emerald-950 to-teal-900 bg-clip-text text-xl font-extrabold tracking-tight text-transparent sm:text-2xl dark:from-white dark:via-emerald-100 dark:to-teal-200">
                    รายละเอียดการจองรถ
                  </h1>

                  <span className="shadow-2xs inline-flex items-center gap-1 rounded-lg border border-emerald-500/25 bg-gradient-to-r from-emerald-500/15 to-teal-500/15 px-2.5 py-1 text-xs font-bold tabular-nums text-emerald-700 dark:border-emerald-400/25 dark:text-emerald-300">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    ใบจอง #{booking.bookingId}
                  </span>
                </div>

                <p className="text-muted-foreground mt-1 text-xs sm:text-sm">
                  ข้อมูลการขอใช้ยานพาหนะราชการ กำหนดการเดินทาง และพนักงานขับรถ
                </p>
              </div>
            </div>

            <StatusBadge status={booking.status} />
          </div>
        </div>
      </div>

      {/* CAR HERO SECTION */}
      <Section
        title="ข้อมูลยานพาหนะที่ใช้เดินทาง"
        icon={<CarFront className="h-4 w-4" aria-hidden="true" />}
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          {/* CLEAN SINGLE-FRAME CAR IMAGE */}
          <div className="border-border bg-muted/20 shadow-xs relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl border sm:w-56">
            <CarImageCell
              src={getMainCarImage(booking.carImage) ?? ''}
              alt={carTitle}
              fillParent
              priority
              className="rounded-none border-0 shadow-none ring-0"
            />
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-foreground text-lg font-extrabold tracking-tight sm:text-xl">
                {carTitle}
              </h2>

              {booking.carCode && (
                <span className="inline-flex items-center rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs font-bold tabular-nums text-emerald-700 ring-1 ring-inset ring-emerald-500/25 dark:text-emerald-300">
                  {booking.carCode}
                </span>
              )}
            </div>

            {brandSubtitle && (
              <p className="text-muted-foreground text-sm font-medium">
                {brandSubtitle}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <span className="shadow-2xs inline-flex items-center gap-2 rounded-xl border border-slate-300/90 bg-gradient-to-b from-white to-slate-100 px-3.5 py-2 text-xs font-bold tabular-nums text-slate-800 dark:border-slate-700 dark:from-slate-800 dark:to-slate-900 dark:text-slate-100">
                <CarFront
                  className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                ทะเบียน {booking.licensePlate || '-'}
              </span>

              <span className="shadow-2xs inline-flex items-center gap-2 rounded-xl border border-teal-500/20 bg-gradient-to-r from-teal-500/10 to-cyan-500/10 px-3.5 py-2 text-xs font-semibold text-teal-800 dark:border-teal-400/25 dark:text-teal-200">
                <CarFront
                  className="h-4 w-4 text-teal-600 dark:text-teal-400"
                  aria-hidden="true"
                />
                {booking.typeName || 'ไม่ระบุประเภทรถ'}
              </span>
            </div>
          </div>
        </div>
      </Section>

      {/* MAIN TWO-COLUMN GRID */}
      <div className="grid items-start gap-5 xl:grid-cols-[1.5fr_1fr]">
        {/* LEFT COLUMN */}
        <div className="space-y-5">
          <Section
            title="วันและเวลาใช้งาน"
            icon={<CalendarDays className="h-4 w-4" aria-hidden="true" />}
          >
            <div className="grid gap-3.5 sm:grid-cols-2">
              <DateCard
                title="เริ่มใช้งาน"
                date={booking.startDate}
                time={booking.startTime}
                variant="start"
              />

              <DateCard
                title="สิ้นสุดการใช้งาน"
                date={booking.endDate}
                time={booking.endTime}
                variant="end"
              />
            </div>
          </Section>

          <Section
            title="รายละเอียดการเดินทาง"
            icon={<Route className="h-4 w-4" aria-hidden="true" />}
          >
            <div className="grid gap-3.5 sm:grid-cols-2">
              <InfoCard
                icon={<FileText />}
                label="เรื่อง / วัตถุประสงค์"
                value={booking.subject}
                accent="emerald"
              />

              <InfoCard
                icon={<MapPin />}
                label="สถานที่ / จุดหมายปลายทาง"
                value={booking.destination}
                accent="rose"
              />

              <InfoCard
                icon={<UsersRound />}
                label="จำนวนผู้ร่วมเดินทาง"
                value={`${booking.countPeople ?? 0} คน`}
                accent="teal"
              />

              <InfoCard
                icon={<UsersRound />}
                label="รายชื่อผู้ร่วมเดินทาง"
                value={booking.listPeople}
                accent="cyan"
              />
            </div>
          </Section>
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-5">
          <Section
            title="ข้อมูลผู้ขอใช้รถ"
            icon={<UserRound className="h-4 w-4" aria-hidden="true" />}
          >
            <div className="space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500/20 to-cyan-500/20 text-teal-700 ring-1 ring-inset ring-teal-500/25 dark:text-teal-300">
                  <UserRound className="h-6 w-6" aria-hidden="true" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-foreground truncate text-sm font-bold">
                    {booking.bookingName || '-'}
                  </p>
                  <p className="text-muted-foreground mt-0.5 text-xs tabular-nums">
                    รหัสบุคลากร: {booking.userCode || '-'}
                  </p>
                </div>
              </div>

              {/* DEPARTMENT BOX */}
              <div className="rounded-xl border border-teal-500/20 bg-gradient-to-r from-teal-500/[0.08] via-cyan-500/[0.04] to-transparent p-3.5">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-500/15 text-teal-700 dark:text-teal-300">
                    <Building2 className="h-4.5 w-4.5" aria-hidden="true" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-muted-foreground text-[11px] font-medium">
                      แผนก / หน่วยงานผู้จอง
                    </p>
                    <p className="text-foreground mt-0.5 text-sm font-bold leading-5">
                      {departmentName}
                    </p>
                  </div>
                </div>
              </div>

              {/* CONTACT BADGES */}
              <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
                <div className="rounded-xl border border-sky-500/20 bg-gradient-to-br from-sky-500/10 to-blue-500/5 p-3">
                  <div className="flex items-center gap-1.5 text-sky-700 dark:text-sky-300">
                    <PhoneCall
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="text-[11px] font-semibold">
                      เบอร์ภายใน
                    </span>
                  </div>
                  <p className="text-foreground mt-1.5 text-sm font-bold tabular-nums">
                    {telDep}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 to-teal-500/5 p-3">
                  <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
                    <Phone
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="text-[11px] font-semibold">
                      โทรศัพท์มือถือ
                    </span>
                  </div>
                  <p className="text-foreground mt-1.5 text-sm font-bold tabular-nums">
                    {formatPhone(booking.phone) || '-'}
                  </p>
                </div>
              </div>
            </div>
          </Section>

          <Section
            title="พนักงานขับรถ"
            icon={<CarFront className="h-4 w-4" aria-hidden="true" />}
          >
            {booking.cUCode ? (
              <div className="shadow-2xs overflow-hidden rounded-xl border border-emerald-500/25 bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-transparent p-4">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm shadow-emerald-500/20">
                    <UserRound className="h-5 w-5" aria-hidden="true" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-foreground text-sm font-bold">
                        {booking.driverName?.trim() || 'ไม่พบข้อมูลชื่อคนขับ'}
                      </p>

                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        มอบหมายแล้ว
                      </span>
                    </div>

                    <p className="text-muted-foreground mt-1 flex items-center gap-1 text-xs tabular-nums">
                      <Hash className="h-3 w-3" aria-hidden="true" />
                      รหัสพนักงาน {booking.cUCode}
                    </p>
                  </div>
                </div>

                {booking.driverPhone && (
                  <div className="mt-3.5 flex items-center gap-2 border-t border-emerald-500/15 pt-3 text-xs font-semibold tabular-nums text-emerald-800 dark:text-emerald-200">
                    <Phone
                      className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                    {formatPhone(booking.driverPhone)}
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-amber-500/35 bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-transparent px-4 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                    <AlertCircle className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-foreground text-sm font-semibold">
                      ยังไม่ได้กำหนดพนักงานขับรถ
                    </p>
                    <p className="text-muted-foreground text-xs">
                      สามารถเลือกพนักงานขับรถได้จากหน้ารายการจองรถ
                    </p>
                  </div>
                </div>
              </div>
            )}
          </Section>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// SUB COMPONENTS
// ============================================================

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="border-border/80 bg-card overflow-hidden rounded-2xl border shadow-sm">
      <div className="border-border/70 from-muted/50 via-muted/25 flex items-center gap-2.5 border-b bg-gradient-to-r to-transparent px-4 py-3.5 sm:px-5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/15 to-teal-500/15 text-emerald-700 ring-1 ring-inset ring-emerald-500/20 dark:text-emerald-300">
          {icon}
        </div>

        <h3 className="text-foreground text-sm font-bold tracking-tight">
          {title}
        </h3>
      </div>

      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}

function InfoCard({
  icon,
  label,
  value,
  accent = 'emerald',
}: {
  icon: ReactNode;
  label: string;
  value?: string | null;
  accent?: 'emerald' | 'teal' | 'cyan' | 'rose';
}) {
  const accentStyles = {
    emerald:
      'from-emerald-500/15 to-teal-500/15 text-emerald-700 ring-emerald-500/20 dark:text-emerald-300',
    teal: 'from-teal-500/15 to-cyan-500/15 text-teal-700 ring-teal-500/20 dark:text-teal-300',
    cyan: 'from-cyan-500/15 to-sky-500/15 text-cyan-700 ring-cyan-500/20 dark:text-cyan-300',
    rose: 'from-rose-500/15 to-orange-500/10 text-rose-600 ring-rose-500/20 dark:text-rose-400',
  };

  return (
    <div className="border-border/70 bg-muted/20 hover:border-border flex min-w-0 items-start gap-3 rounded-xl border p-3.5 transition-colors">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ring-1 ring-inset [&>svg]:h-4 [&>svg]:w-4 ${accentStyles[accent]}`}
      >
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-muted-foreground text-[11px] font-medium">{label}</p>

        <p className="text-foreground mt-1 whitespace-pre-line break-words text-sm font-semibold leading-6">
          {value || '-'}
        </p>
      </div>
    </div>
  );
}

function DateCard({
  title,
  date,
  time,
  variant,
}: {
  title: string;
  date: unknown;
  time: unknown;
  variant: 'start' | 'end';
}) {
  const isStart = variant === 'start';

  return (
    <div
      className={`shadow-2xs rounded-xl border p-4 ${
        isStart
          ? 'border-emerald-500/25 bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent'
          : 'border-teal-500/25 bg-gradient-to-br from-teal-500/10 via-cyan-500/5 to-transparent'
      }`}
    >
      <div className="flex items-center justify-between">
        <p
          className={`text-xs font-bold ${
            isStart
              ? 'text-emerald-700 dark:text-emerald-300'
              : 'text-teal-700 dark:text-teal-300'
          }`}
        >
          {title}
        </p>

        <span
          className={`h-2.5 w-2.5 rounded-full ${
            isStart
              ? 'ring-3 bg-emerald-500 ring-emerald-500/20'
              : 'ring-3 bg-teal-500 ring-teal-500/20'
          }`}
        />
      </div>

      <div className="text-foreground mt-3 flex items-center gap-2 text-sm font-bold">
        <CalendarDays
          className={`h-4 w-4 shrink-0 ${
            isStart
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-teal-600 dark:text-teal-400'
          }`}
          aria-hidden="true"
        />
        {formatThaiDate(date)}
      </div>

      <div className="text-muted-foreground mt-2 flex items-center gap-2 text-sm font-medium tabular-nums">
        <Clock3 className="h-4 w-4 shrink-0" aria-hidden="true" />
        {formatTime(time)} น.
      </div>
    </div>
  );
}

function StatusBadge({
  status,
}: {
  status: 'pending' | 'approved' | 'cancelled';
}) {
  const config = {
    pending: {
      text: 'รออนุมัติ',
      dot: 'bg-amber-500',
      className:
        'border-amber-500/25 bg-gradient-to-r from-amber-500/15 to-orange-500/10 text-amber-700 dark:text-amber-300',
    },
    approved: {
      text: 'อนุมัติแล้ว',
      dot: 'bg-emerald-500',
      className:
        'border-emerald-500/25 bg-gradient-to-r from-emerald-500/15 to-teal-500/10 text-emerald-700 dark:text-emerald-300',
    },
    cancelled: {
      text: 'ยกเลิก',
      dot: 'bg-rose-500',
      className:
        'border-rose-500/25 bg-gradient-to-r from-rose-500/15 to-red-500/10 text-rose-700 dark:text-rose-300',
    },
  };

  const current = config[status] ?? config.pending;

  return (
    <span
      className={`shadow-2xs inline-flex w-fit items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold ${current.className}`}
    >
      <span className={`h-2 w-2 rounded-full ${current.dot}`} />
      {current.text}
    </span>
  );
}

function BookingDetailSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl animate-pulse space-y-5 pb-10 pt-5">
      <div className="border-border bg-card h-28 rounded-2xl border p-6">
        <div className="bg-muted h-6 w-1/3 rounded-lg" />
        <div className="bg-muted mt-3 h-4 w-1/2 rounded-lg" />
      </div>
      <div className="border-border bg-card flex flex-col gap-5 rounded-2xl border p-6 sm:flex-row">
        <div className="bg-muted aspect-[16/10] w-full rounded-xl sm:w-56" />
        <div className="flex-1 space-y-3">
          <div className="bg-muted h-6 w-1/3 rounded-lg" />
          <div className="bg-muted h-4 w-1/4 rounded-lg" />
          <div className="flex gap-2 pt-2">
            <div className="bg-muted h-9 w-32 rounded-xl" />
            <div className="bg-muted h-9 w-32 rounded-xl" />
          </div>
        </div>
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div className="bg-muted/40 h-80 rounded-2xl" />
        <div className="bg-muted/40 h-80 rounded-2xl" />
      </div>
    </div>
  );
}

function getMainCarImage(carImage: unknown): string | null {
  if (!carImage) return null;

  if (Array.isArray(carImage)) {
    return typeof carImage[0] === 'string' ? carImage[0] : null;
  }

  if (typeof carImage !== 'string') return null;

  const value = carImage.trim();
  if (!value) return null;

  try {
    const parsed: unknown = JSON.parse(value);

    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const data = parsed as {
        main?: unknown;
        images?: unknown;
      };

      if (typeof data.main === 'string' && data.main.trim()) {
        return data.main;
      }

      if (Array.isArray(data.images) && typeof data.images[0] === 'string') {
        return data.images[0];
      }
    }

    if (Array.isArray(parsed) && typeof parsed[0] === 'string') {
      return parsed[0];
    }
  } catch {
    if (
      value.startsWith('/') ||
      value.startsWith('http://') ||
      value.startsWith('https://')
    ) {
      return value;
    }
  }

  return null;
}

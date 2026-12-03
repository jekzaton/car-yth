'use client';

import { useMemo } from 'react';
import { CalendarDays, CarFront, Sparkles } from 'lucide-react';

import type { BookingCalendarItem } from '@/types/bookingCalendarType';
import { getCarTypeColor } from '@/utils/carTypeColor';

type CalendarHeaderProps = {
  bookings: BookingCalendarItem[];
};

export default function CalendarHeader({ bookings }: CalendarHeaderProps) {
  const typeSummary = useMemo(() => {
    const summary = new Map<
      number,
      {
        typeCarId: number;
        typeName: string;
        count: number;
      }
    >();

    bookings.forEach((booking) => {
      const typeCarId = Number(booking.typeCarId ?? booking.typeCar ?? 0);
      const current = summary.get(typeCarId);

      if (current) {
        current.count += 1;
        return;
      }

      summary.set(typeCarId, {
        typeCarId,
        typeName: booking.typeName?.trim() || 'ไม่ระบุประเภท',
        count: 1,
      });
    });

    return Array.from(summary.values()).sort(
      (a, b) => a.typeCarId - b.typeCarId,
    );
  }, [bookings]);

  return (
    <div className="border-border/80 relative overflow-hidden border-b bg-gradient-to-r from-blue-500/[0.08] via-indigo-500/[0.04] to-violet-500/[0.06] px-5 py-5 sm:px-6">
      <div
        aria-hidden="true"
        className="bg-blue-500/12 pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 left-1/3 h-44 w-44 rounded-full bg-violet-500/10 blur-3xl"
      />

      <div className="relative flex flex-col gap-4">
        {/* TOP ROW */}
        <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5 sm:gap-4">
            <div className="sm:h-13 sm:w-13 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white shadow-lg shadow-blue-600/25 ring-1 ring-inset ring-white/30">
              <CalendarDays
                className="h-6 w-6"
                strokeWidth={2.2}
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-900 bg-clip-text text-lg font-extrabold tracking-tight text-transparent sm:text-xl dark:from-white dark:via-blue-100 dark:to-indigo-200">
                  ปฏิทินการใช้รถราชการ
                </h1>

                <span className="shadow-2xs inline-flex items-center gap-1 rounded-full border border-blue-500/25 bg-gradient-to-r from-blue-500/15 via-indigo-500/15 to-violet-500/15 px-2.5 py-0.5 text-[10px] font-bold text-blue-800 dark:border-blue-400/25 dark:text-blue-200">
                  <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                  Approved Bookings
                </span>
              </div>

              <p className="text-muted-foreground mt-0.5 text-xs sm:text-sm">
                แสดงรายการจองรถที่ได้รับการอนุมัติแล้วในช่วงเวลาที่ดูอยู่
              </p>
            </div>
          </div>

          {/* TOTAL BADGE */}
          <div className="shadow-2xs from-emerald-500/12 to-teal-500/12 inline-flex w-fit shrink-0 items-center gap-2 rounded-xl border border-emerald-500/25 bg-gradient-to-r px-4 py-2 text-xs font-extrabold tabular-nums text-emerald-800 sm:text-sm dark:text-emerald-200">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>
              ทั้งหมด {bookings.length.toLocaleString('th-TH')} รายการ
            </span>
          </div>
        </div>

        {/* TYPE SUMMARY PILLS */}
        {typeSummary.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground mr-1 text-xs font-semibold">
              ประเภทรถ
            </span>

            {typeSummary.map((item) => (
              <div
                key={item.typeCarId}
                className={`shadow-2xs inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold ${getCarTypeColor(
                  item.typeCarId,
                )}`}
              >
                <CarFront className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{item.typeName}</span>
                <span className="bg-background/80 text-foreground shadow-2xs flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-extrabold tabular-nums">
                  {item.count.toLocaleString('th-TH')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

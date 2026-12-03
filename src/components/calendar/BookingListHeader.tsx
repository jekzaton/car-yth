'use client';

import { CarFront, Sparkles, X } from 'lucide-react';

interface BookingListHeaderProps {
  typeName?: string | null;
  bookingCount: number;
  onClose: () => void;
}

export default function BookingListHeader({
  typeName,
  bookingCount,
  onClose,
}: BookingListHeaderProps) {
  return (
    <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-700 px-4 py-5 text-white sm:px-6 sm:py-6">
      {/* TOP ACCENT */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-300 via-indigo-200 to-violet-300/80"
      />

      {/* AMBIENT DECORATION */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-12 size-40 rounded-full bg-white/10 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-12 left-1/3 size-32 rounded-full bg-violet-400/20 blur-2xl"
      />

      {/* CLOSE BUTTON */}
      <button
        type="button"
        onClick={onClose}
        aria-label="ปิดรายการจองรถ"
        className="absolute right-4 top-4 z-10 flex size-9 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <X className="size-4.5" aria-hidden="true" />
      </button>

      {/* HEADER CONTENT */}
      <div className="relative flex items-center gap-3.5 pr-10 sm:gap-4">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-white/25 bg-white/15 shadow-lg ring-1 ring-inset ring-white/20 backdrop-blur-md sm:size-14">
          <CarFront className="size-6 sm:size-7" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-50 ring-1 ring-inset ring-white/25">
            <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
            รายการจองรถราชการ
          </span>

          <h2 className="mt-1 truncate text-lg font-extrabold tracking-tight sm:text-xl">
            {typeName?.trim() || 'รายการจองรถ'}
          </h2>

          <div className="bg-white/12 mt-2 inline-flex items-center gap-2 rounded-full border border-white/20 px-2.5 py-1 text-xs font-semibold text-white">
            <span className="size-1.5 rounded-full bg-emerald-300" />
            <span>ทั้งหมด {bookingCount.toLocaleString('th-TH')} รายการ</span>
          </div>
        </div>
      </div>
    </div>
  );
}

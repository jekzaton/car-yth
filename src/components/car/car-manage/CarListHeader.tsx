'use client';

import type { MouseEvent } from 'react';
import { BookingStatus } from '@/types/carBookingType';
import {
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  CirclePlus,
  Clock3,
  RotateCcw,
  Search,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';

type CarListHeaderProps = {
  search: string;
  onSearchChange: (value: string) => void;

  statusFilter: 'all' | BookingStatus;
  onStatusFilterChange: (value: 'all' | BookingStatus) => void;

  dateFrom: string;
  dateTo: string;
  onDateFromChange: (value: string) => void;
  onDateToChange: (value: string) => void;
  onClearDate: () => void;

  total: number;
  resultCount: number;

  pendingCount: number;
  approvedCount: number;
  cancelledCount: number;

  onCreate: () => void;
};

export default function CarListHeader({
  search,
  onSearchChange,

  statusFilter,
  onStatusFilterChange,

  dateFrom,
  dateTo,
  onDateFromChange,
  onDateToChange,
  onClearDate,

  total,
  resultCount,

  pendingCount,
  approvedCount,
  cancelledCount,

  onCreate,
}: CarListHeaderProps) {
  const openDatePicker = (event: MouseEvent<HTMLInputElement>) => {
    const input = event.currentTarget;

    if ('showPicker' in input) {
      try {
        input.showPicker();
      } catch {
        // fallback ใช้พฤติกรรมปกติของเบราว์เซอร์
      }
    }
  };

  const hasActiveFilters = Boolean(
    search.trim() || statusFilter !== 'all' || dateFrom || dateTo,
  );

  const handleResetAllFilters = () => {
    onSearchChange('');
    onStatusFilterChange('all');
    onClearDate();
  };

  return (
    <section className="border-border/80 bg-card relative overflow-hidden rounded-3xl border shadow-sm">
      {/* TOP GRADIENT ACCENT BAR */}
      <div
        aria-hidden="true"
        className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500"
      />

      {/* AMBIENT BACKGROUND GLOW */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-emerald-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/3 h-52 w-52 rounded-full bg-teal-500/10 blur-3xl"
      />

      <div className="relative space-y-6 bg-gradient-to-br from-emerald-500/[0.06] via-teal-500/[0.02] to-transparent p-5 sm:p-6">
        {/* ================= HEADER TOP ================= */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 text-white shadow-lg shadow-emerald-500/25 ring-1 ring-inset ring-white/30">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-t from-black/15 via-transparent to-white/25"
              />
              <CalendarCheck2
                className="drop-shadow-2xs relative h-6 w-6"
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="bg-gradient-to-r from-slate-900 via-emerald-950 to-teal-900 bg-clip-text text-xl font-extrabold tracking-tight text-transparent sm:text-2xl dark:from-white dark:via-emerald-100 dark:to-teal-200">
                  รายการจองรถ
                </h1>

                <span className="shadow-2xs hidden items-center gap-1 rounded-full border border-emerald-500/25 bg-gradient-to-r from-emerald-500/15 via-teal-500/15 to-cyan-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 sm:inline-flex dark:border-emerald-400/25 dark:text-emerald-300">
                  <Sparkles
                    className="h-3 w-3 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  ระบบจัดการยานพาหนะ
                </span>
              </div>

              <p className="text-muted-foreground mt-1 text-xs sm:text-sm">
                ตรวจสอบ อนุมัติ และบริหารจัดการรายการจองรถราชการ
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="shadow-2xs inline-flex h-10 items-center gap-1.5 rounded-xl border border-emerald-500/20 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 px-4 text-xs font-semibold text-emerald-800 dark:border-emerald-400/25 dark:text-emerald-200">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              ทั้งหมด <span className="font-bold tabular-nums">
                {total}
              </span>{' '}
              รายการ
            </span>

            <button
              type="button"
              onClick={onCreate}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 px-4 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 ring-1 ring-inset ring-white/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-emerald-700 hover:via-teal-700 hover:to-cyan-700 hover:shadow-lg hover:shadow-emerald-600/25 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 active:translate-y-0"
            >
              <CirclePlus className="h-4 w-4" aria-hidden="true" />
              จองรถ
            </button>
          </div>
        </div>

        {/* ================= INTERACTIVE KPI CARDS ================= */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {/* TOTAL */}
          <button
            type="button"
            onClick={() => onStatusFilterChange('all')}
            aria-pressed={statusFilter === 'all'}
            className={`group rounded-2xl border p-4 text-left transition-all duration-200 ${
              statusFilter === 'all'
                ? 'from-teal-500/12 via-cyan-500/6 to-card border-teal-500/40 bg-gradient-to-br shadow-sm ring-2 ring-teal-500/20'
                : 'border-border/70 bg-card/80 hover:border-teal-500/30 hover:bg-teal-500/[0.04]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-muted-foreground text-xs font-semibold">
                  ทั้งหมด
                </p>
                <p className="text-foreground mt-1 text-2xl font-extrabold tabular-nums">
                  {total}
                </p>
              </div>

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500/15 to-cyan-500/15 text-teal-700 ring-1 ring-inset ring-teal-500/20 transition-transform group-hover:scale-105 dark:text-teal-300">
                <CalendarCheck2 className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>
          </button>

          {/* PENDING */}
          <button
            type="button"
            onClick={() =>
              onStatusFilterChange(
                statusFilter === 'pending' ? 'all' : 'pending',
              )
            }
            aria-pressed={statusFilter === 'pending'}
            className={`group rounded-2xl border p-4 text-left transition-all duration-200 ${
              statusFilter === 'pending'
                ? 'via-orange-500/8 to-card border-amber-500/45 bg-gradient-to-br from-amber-500/15 shadow-sm ring-2 ring-amber-500/25'
                : 'border-amber-500/20 bg-gradient-to-br from-amber-500/10 to-orange-500/5 hover:border-amber-500/35'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                  รออนุมัติ
                </p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums text-amber-700 dark:text-amber-300">
                  {pendingCount}
                </p>
              </div>

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 ring-1 ring-inset ring-amber-500/25 transition-transform group-hover:scale-105 dark:text-amber-300">
                <Clock3 className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>
          </button>

          {/* APPROVED */}
          <button
            type="button"
            onClick={() =>
              onStatusFilterChange(
                statusFilter === 'approved' ? 'all' : 'approved',
              )
            }
            aria-pressed={statusFilter === 'approved'}
            className={`group rounded-2xl border p-4 text-left transition-all duration-200 ${
              statusFilter === 'approved'
                ? 'via-teal-500/8 to-card border-emerald-500/45 bg-gradient-to-br from-emerald-500/15 shadow-sm ring-2 ring-emerald-500/25'
                : 'border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 to-teal-500/5 hover:border-emerald-500/35'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  อนุมัติแล้ว
                </p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums text-emerald-700 dark:text-emerald-300">
                  {approvedCount}
                </p>
              </div>

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 ring-1 ring-inset ring-emerald-500/25 transition-transform group-hover:scale-105 dark:text-emerald-300">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>
          </button>

          {/* CANCELLED */}
          <button
            type="button"
            onClick={() =>
              onStatusFilterChange(
                statusFilter === 'cancelled' ? 'all' : 'cancelled',
              )
            }
            aria-pressed={statusFilter === 'cancelled'}
            className={`group rounded-2xl border p-4 text-left transition-all duration-200 ${
              statusFilter === 'cancelled'
                ? 'via-red-500/8 to-card border-rose-500/45 bg-gradient-to-br from-rose-500/15 shadow-sm ring-2 ring-rose-500/25'
                : 'border-rose-500/20 bg-gradient-to-br from-rose-500/10 to-red-500/5 hover:border-rose-500/35'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                  ยกเลิก
                </p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums text-rose-700 dark:text-rose-300">
                  {cancelledCount}
                </p>
              </div>

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-600 ring-1 ring-inset ring-rose-500/25 transition-transform group-hover:scale-105 dark:text-rose-300">
                <XCircle className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>
          </button>
        </div>

        {/* ================= FILTER CONTROLS ================= */}
        <div className="space-y-3">
          <div className="flex w-full flex-col gap-3 lg:flex-row lg:items-end">
            {/* SEARCH INPUT */}
            <div className="min-w-0 flex-1">
              <label
                htmlFor="booking-search-input"
                className="text-muted-foreground mb-1.5 block text-xs font-semibold"
              >
                ค้นหารายการ
              </label>

              <div className="relative">
                <Search
                  className="text-muted-foreground pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                  aria-hidden="true"
                />

                <input
                  id="booking-search-input"
                  type="text"
                  value={search}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="ค้นหา ผู้จอง แผนก รถ ทะเบียน เรื่อง หรือสถานที่..."
                  className={`border-border bg-background text-foreground placeholder:text-muted-foreground shadow-2xs h-11 w-full rounded-xl border pl-10 text-sm outline-none transition hover:border-emerald-500/40 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 ${
                    search ? 'pr-10' : 'pr-4'
                  }`}
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="ล้างคำค้นหา"
                    title="ล้างคำค้นหา"
                    className="text-muted-foreground absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg transition hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {/* STATUS SELECT */}
            <div className="w-full shrink-0 sm:w-44">
              <label
                htmlFor="booking-status-select"
                className="text-muted-foreground mb-1.5 block text-xs font-semibold"
              >
                สถานะ
              </label>

              <div className="relative">
                <select
                  id="booking-status-select"
                  value={statusFilter}
                  onChange={(e) =>
                    onStatusFilterChange(
                      e.target.value as 'all' | BookingStatus,
                    )
                  }
                  className="border-border bg-background text-foreground shadow-2xs h-11 w-full cursor-pointer appearance-none rounded-xl border px-4 pr-10 text-sm font-medium outline-none transition hover:border-emerald-500/40 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                >
                  <option value="all">ทุกสถานะ</option>
                  <option value="pending">รออนุมัติ</option>
                  <option value="approved">อนุมัติแล้ว</option>
                  <option value="cancelled">ยกเลิก</option>
                </select>

                <ChevronDown
                  className="text-muted-foreground pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* DATE FROM */}
            <div className="w-full shrink-0 sm:w-48">
              <label
                htmlFor="booking-date-from"
                className="text-muted-foreground mb-1.5 flex items-center gap-1.5 text-xs font-semibold"
              >
                <CalendarDays
                  className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                วันที่เริ่มต้น
              </label>

              <input
                id="booking-date-from"
                type="date"
                value={dateFrom}
                max={dateTo || undefined}
                onChange={(e) => onDateFromChange(e.target.value)}
                onClick={openDatePicker}
                className="border-border bg-background text-foreground shadow-2xs h-11 w-full cursor-pointer rounded-xl border px-3 text-sm font-medium tabular-nums outline-none transition hover:border-emerald-500/40 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>

            {/* DATE TO */}
            <div className="w-full shrink-0 sm:w-48">
              <label
                htmlFor="booking-date-to"
                className="text-muted-foreground mb-1.5 flex items-center gap-1.5 text-xs font-semibold"
              >
                <CalendarDays
                  className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400"
                  aria-hidden="true"
                />
                วันที่สิ้นสุด
              </label>

              <input
                id="booking-date-to"
                type="date"
                value={dateTo}
                min={dateFrom || undefined}
                onChange={(e) => onDateToChange(e.target.value)}
                onClick={openDatePicker}
                className="border-border bg-background text-foreground shadow-2xs h-11 w-full cursor-pointer rounded-xl border px-3 text-sm font-medium tabular-nums outline-none transition hover:border-teal-500/40 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
              />
            </div>

            {/* CLEAR DATE BUTTON */}
            {(dateFrom || dateTo) && (
              <button
                type="button"
                onClick={onClearDate}
                title="ล้างช่วงวันที่"
                className="border-border bg-background text-muted-foreground shadow-2xs inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition hover:border-rose-500/35 hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                <span className="lg:hidden 2xl:inline">ล้างวันที่</span>
              </button>
            )}
          </div>

          {/* ================= RESULT SUMMARY BAR ================= */}
          <div className="border-border/60 bg-muted/35 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-muted-foreground text-xs">
                พบผลลัพธ์
                <span className="mx-1.5 font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                  {resultCount}
                </span>
                รายการ
              </p>

              {(dateFrom || dateTo) && (
                <span className="inline-flex items-center gap-1 rounded-lg border border-teal-500/20 bg-teal-500/10 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-teal-700 dark:text-teal-300">
                  <CalendarDays className="h-3 w-3" aria-hidden="true" />
                  {dateFrom && dateTo
                    ? `${dateFrom} ถึง ${dateTo}`
                    : dateFrom
                      ? `ตั้งแต่ ${dateFrom}`
                      : `ถึง ${dateTo}`}
                </span>
              )}

              {statusFilter !== 'all' && (
                <span className="inline-flex items-center rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                  {statusFilter === 'pending' && 'สถานะ: รออนุมัติ'}
                  {statusFilter === 'approved' && 'สถานะ: อนุมัติแล้ว'}
                  {statusFilter === 'cancelled' && 'สถานะ: ยกเลิก'}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetAllFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 transition hover:text-emerald-600 dark:text-teal-300 dark:hover:text-emerald-400"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  ล้างตัวกรองทั้งหมด
                </button>
              )}

              <span className="text-muted-foreground hidden text-[11px] tabular-nums sm:inline">
                จากทั้งหมด {total} รายการ
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

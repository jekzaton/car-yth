'use client';

import type { MouseEvent } from 'react';
import {
  CalendarDays,
  CarFront,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';

type UsageHeaderProps = {
  search: string;
  total: number;

  startDate: string;
  endDate: string;

  onSearchChange: (value: string) => void;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  onClearDate: () => void;
};

export default function UsageHeader({
  search,
  total,

  startDate,
  endDate,

  onSearchChange,
  onStartDateChange,
  onEndDateChange,
  onClearDate,
}: UsageHeaderProps) {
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

  const hasActiveFilter = Boolean(search.trim() || startDate || endDate);

  const handleResetAll = () => {
    if (search) onSearchChange('');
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
        className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-emerald-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-teal-500/10 blur-3xl"
      />

      <div className="relative space-y-5 bg-gradient-to-br from-emerald-500/[0.06] via-teal-500/[0.02] to-transparent p-5 sm:p-6">
        {/* ================= HEADER TOP ================= */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 text-white shadow-lg shadow-emerald-500/25 ring-1 ring-inset ring-white/30">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-t from-black/15 via-transparent to-white/25"
              />
              <CarFront
                className="drop-shadow-2xs relative h-6 w-6"
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="bg-gradient-to-r from-slate-900 via-emerald-950 to-teal-900 bg-clip-text text-lg font-extrabold tracking-tight text-transparent sm:text-xl dark:from-white dark:via-emerald-100 dark:to-teal-200">
                  รายการใช้งานรถยนต์
                </h1>

                <span className="shadow-2xs hidden items-center gap-1 rounded-full border border-emerald-500/25 bg-gradient-to-r from-emerald-500/15 via-teal-500/15 to-cyan-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 sm:inline-flex dark:border-emerald-400/25 dark:text-emerald-300">
                  <Sparkles
                    className="h-3 w-3 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  บันทึกการเดินรถ
                </span>
              </div>

              <p className="text-muted-foreground mt-1 text-xs sm:text-sm">
                ตรวจสอบประวัติการเดินทาง เลขไมล์ และข้อมูลการใช้งานยานพาหนะ
              </p>
            </div>
          </div>

          {/* TOTAL BADGE */}
          <div className="flex items-center gap-2">
            <span className="shadow-2xs inline-flex h-10 items-center gap-2 rounded-xl border border-emerald-500/20 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 px-4 text-xs font-semibold text-emerald-800 dark:border-emerald-400/25 dark:text-emerald-200">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              ทั้งหมด{' '}
              <span className="font-extrabold tabular-nums text-emerald-700 dark:text-emerald-300">
                {total}
              </span>{' '}
              รายการ
            </span>
          </div>
        </div>

        {/* ================= FILTER CONTROLS (SINGLE-ROW ALIGNMENT) ================= */}
        <div className="grid gap-3 lg:grid-cols-12 lg:items-end">
          {/* SEARCH INPUT */}
          <div className="lg:col-span-4">
            <label
              htmlFor="usage-search-input"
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
                id="usage-search-input"
                type="text"
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder="ค้นหา คนขับ รถ ทะเบียน หน่วยงาน หรือสถานที่..."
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

          {/* START DATE */}
          <div className="sm:col-span-6 lg:col-span-3">
            <label
              htmlFor="usage-start-date"
              className="text-muted-foreground mb-1.5 flex items-center gap-1.5 text-xs font-semibold"
            >
              <CalendarDays
                className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
              ตั้งแต่วันที่
            </label>

            <input
              id="usage-start-date"
              type="date"
              value={startDate}
              max={endDate || undefined}
              onChange={(event) => onStartDateChange(event.target.value)}
              onClick={openDatePicker}
              className="border-border bg-background text-foreground shadow-2xs h-11 w-full cursor-pointer rounded-xl border px-3 text-sm font-medium tabular-nums outline-none transition hover:border-emerald-500/40 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>

          {/* END DATE */}
          <div className="sm:col-span-6 lg:col-span-3">
            <label
              htmlFor="usage-end-date"
              className="text-muted-foreground mb-1.5 flex items-center gap-1.5 text-xs font-semibold"
            >
              <CalendarDays
                className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400"
                aria-hidden="true"
              />
              ถึงวันที่
            </label>

            <input
              id="usage-end-date"
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(event) => onEndDateChange(event.target.value)}
              onClick={openDatePicker}
              className="border-border bg-background text-foreground shadow-2xs h-11 w-full cursor-pointer rounded-xl border px-3 text-sm font-medium tabular-nums outline-none transition hover:border-teal-500/40 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
            />
          </div>

          {/* CLEAR BUTTON */}
          <div className="lg:col-span-2">
            <button
              type="button"
              disabled={!hasActiveFilter}
              onClick={handleResetAll}
              className="border-border bg-background text-muted-foreground shadow-2xs inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-all hover:border-rose-500/35 hover:bg-rose-500/10 hover:text-rose-600 disabled:pointer-events-none disabled:opacity-45 dark:hover:text-rose-400"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>ล้างการค้นหา</span>
            </button>
          </div>
        </div>

        {/* ================= ACTIVE FILTER STATUS BAR ================= */}
        {hasActiveFilter && (
          <div className="border-border/60 bg-muted/35 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-muted-foreground font-medium">
                ตัวกรองที่ใช้งาน:
              </span>

              {search.trim() && (
                <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                  คำค้น: &ldquo;{search.trim()}&rdquo;
                </span>
              )}

              {(startDate || endDate) && (
                <span className="inline-flex items-center gap-1 rounded-lg border border-teal-500/20 bg-teal-500/10 px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-teal-700 dark:text-teal-300">
                  <CalendarDays className="h-3 w-3" aria-hidden="true" />
                  {startDate && endDate
                    ? `${startDate} ถึง ${endDate}`
                    : startDate
                      ? `ตั้งแต่ ${startDate}`
                      : `ถึง ${endDate}`}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 transition hover:text-emerald-600 dark:text-teal-300 dark:hover:text-emerald-400"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              รีเซ็ตทั้งหมด
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

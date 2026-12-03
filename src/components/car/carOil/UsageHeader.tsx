'use client';

import { useEffect, useState, type MouseEvent } from 'react';
import {
  CalendarDays,
  Check,
  Fuel,
  Plus,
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

  onCreate: () => void;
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
  onCreate,
}: UsageHeaderProps) {
  const [tempStartDate, setTempStartDate] = useState(startDate);
  const [tempEndDate, setTempEndDate] = useState(endDate);

  useEffect(() => {
    setTempStartDate(startDate);
  }, [startDate]);

  useEffect(() => {
    setTempEndDate(endDate);
  }, [endDate]);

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

  const isInvalidRange = Boolean(
    tempStartDate && tempEndDate && tempStartDate > tempEndDate,
  );

  const hasDateChanges = tempStartDate !== startDate || tempEndDate !== endDate;

  const hasActiveFilter = Boolean(
    search.trim() || startDate || endDate || tempStartDate || tempEndDate,
  );

  const handleApplyDate = () => {
    if (isInvalidRange) return;
    onStartDateChange(tempStartDate);
    onEndDateChange(tempEndDate);
  };

  const handleResetAll = () => {
    setTempStartDate('');
    setTempEndDate('');
    if (search) onSearchChange('');
    onStartDateChange('');
    onEndDateChange('');
    onClearDate();
  };

  return (
    <section className="border-border/80 bg-card relative overflow-hidden rounded-3xl border shadow-sm">
      {/* TOP GRADIENT ACCENT BAR */}
      <div
        aria-hidden="true"
        className="h-1.5 w-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500"
      />

      {/* AMBIENT BACKGROUND GLOW */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-amber-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-orange-500/10 blur-3xl"
      />

      <div className="relative space-y-5 bg-gradient-to-br from-amber-500/[0.06] via-orange-500/[0.02] to-transparent p-5 sm:p-6">
        {/* ================= HEADER TOP ================= */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            {/* FUEL ICON BADGE */}
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 text-white shadow-lg shadow-orange-500/25 ring-1 ring-inset ring-white/30">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-t from-black/15 via-transparent to-white/25"
              />
              <Fuel
                className="drop-shadow-2xs relative h-6 w-6"
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="bg-gradient-to-r from-slate-900 via-amber-950 to-orange-900 bg-clip-text text-lg font-extrabold tracking-tight text-transparent sm:text-xl dark:from-white dark:via-amber-100 dark:to-orange-200">
                  รายการเติมน้ำมันรถยนต์
                </h1>

                <span className="shadow-2xs hidden items-center gap-1 rounded-full border border-amber-500/25 bg-gradient-to-r from-amber-500/15 via-orange-500/15 to-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 sm:inline-flex dark:border-amber-400/25 dark:text-amber-200">
                  <Sparkles
                    className="h-3 w-3 text-amber-600 dark:text-amber-400"
                    aria-hidden="true"
                  />
                  เชื้อเพลิง & บิลน้ำมัน
                </span>
              </div>

              <p className="text-muted-foreground mt-1 text-xs sm:text-sm">
                ตรวจสอบประวัติการเติมน้ำมัน ปริมาณลิตร และยอดค่าใช้จ่ายยานพาหนะ
              </p>
            </div>
          </div>

          {/* RIGHT ACTIONS: TOTAL BADGE + CREATE CTA */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="shadow-2xs inline-flex h-10 items-center gap-2 rounded-xl border border-amber-500/25 bg-gradient-to-r from-amber-500/10 to-orange-500/10 px-4 text-xs font-semibold text-amber-800 dark:border-amber-400/25 dark:text-amber-200">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" />
              </span>
              ทั้งหมด{' '}
              <span className="font-extrabold tabular-nums text-orange-700 dark:text-amber-300">
                {total.toLocaleString('th-TH')}
              </span>{' '}
              รายการ
            </span>

            <button
              type="button"
              onClick={onCreate}
              className="group inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 px-4 text-xs font-bold text-white shadow-md shadow-orange-500/20 ring-1 ring-inset ring-white/25 transition-all duration-200 hover:-translate-y-0.5 hover:from-amber-600 hover:via-orange-600 hover:to-rose-600 hover:shadow-lg hover:shadow-orange-500/25 focus:outline-none focus:ring-2 focus:ring-amber-500/40 active:translate-y-0 sm:w-auto sm:text-sm"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/25 transition-transform group-hover:scale-105">
                <Plus
                  className="h-4 w-4"
                  strokeWidth={2.5}
                  aria-hidden="true"
                />
              </span>
              <span>เพิ่มข้อมูลเติมน้ำมัน</span>
            </button>
          </div>
        </div>

        {/* ================= FILTER CONTROLS (SINGLE-ROW ALIGNMENT) ================= */}
        <div className="grid gap-3 lg:grid-cols-12 lg:items-end">
          {/* SEARCH INPUT */}
          <div className="lg:col-span-4">
            <label
              htmlFor="oil-search-input"
              className="text-muted-foreground mb-1.5 block text-xs font-semibold"
            >
              ค้นหารายการ
            </label>

            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-500"
                aria-hidden="true"
              />

              <input
                id="oil-search-input"
                type="text"
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder="ค้นหา คนขับ รถ ทะเบียน หรือชนิดน้ำมัน..."
                className={`border-border bg-background text-foreground placeholder:text-muted-foreground shadow-2xs h-11 w-full rounded-xl border pl-10 text-sm font-medium outline-none transition hover:border-amber-500/45 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 ${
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
              htmlFor="oil-start-date"
              className="text-muted-foreground mb-1.5 flex items-center gap-1.5 text-xs font-semibold"
            >
              <CalendarDays
                className="h-3.5 w-3.5 text-amber-500"
                aria-hidden="true"
              />
              ตั้งแต่วันที่
            </label>

            <input
              id="oil-start-date"
              type="date"
              value={tempStartDate}
              max={tempEndDate || undefined}
              onClick={openDatePicker}
              onChange={(event) => setTempStartDate(event.target.value)}
              className="border-border bg-background text-foreground shadow-2xs h-11 w-full cursor-pointer rounded-xl border px-3 text-sm font-medium tabular-nums outline-none transition hover:border-amber-500/45 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10"
            />
          </div>

          {/* END DATE */}
          <div className="sm:col-span-6 lg:col-span-3">
            <label
              htmlFor="oil-end-date"
              className="text-muted-foreground mb-1.5 flex items-center gap-1.5 text-xs font-semibold"
            >
              <CalendarDays
                className="h-3.5 w-3.5 text-orange-500"
                aria-hidden="true"
              />
              ถึงวันที่
            </label>

            <input
              id="oil-end-date"
              type="date"
              value={tempEndDate}
              min={tempStartDate || undefined}
              onClick={openDatePicker}
              onChange={(event) => setTempEndDate(event.target.value)}
              className="border-border bg-background text-foreground shadow-2xs h-11 w-full cursor-pointer rounded-xl border px-3 text-sm font-medium tabular-nums outline-none transition hover:border-orange-500/45 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
            />
          </div>

          {/* ACTION BUTTONS: APPLY & CLEAR */}
          <div className="flex items-center gap-2 lg:col-span-2">
            <button
              type="button"
              disabled={
                (!tempStartDate && !tempEndDate) ||
                isInvalidRange ||
                !hasDateChanges
              }
              onClick={handleApplyDate}
              className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-3.5 text-xs font-bold text-white shadow-sm shadow-orange-500/20 transition-all hover:from-amber-600 hover:to-orange-600 hover:shadow-md disabled:pointer-events-none disabled:opacity-40"
            >
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>ตกลง</span>
            </button>

            <button
              type="button"
              disabled={!hasActiveFilter}
              onClick={handleResetAll}
              title="ล้างตัวกรองทั้งหมด"
              className="border-border bg-background text-muted-foreground shadow-2xs inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-all hover:border-rose-500/35 hover:bg-rose-500/10 hover:text-rose-600 disabled:pointer-events-none disabled:opacity-40 dark:hover:text-rose-400"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="lg:hidden 2xl:inline">ล้าง</span>
            </button>
          </div>
        </div>

        {/* ================= ACTIVE FILTER STATUS BAR ================= */}
        {(search.trim() || startDate || endDate) && (
          <div className="border-border/60 bg-muted/35 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-muted-foreground font-medium">
                ตัวกรองที่ใช้งาน:
              </span>

              {search.trim() && (
                <span className="inline-flex items-center gap-1 rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:text-amber-200">
                  คำค้น: &ldquo;{search.trim()}&rdquo;
                </span>
              )}

              {(startDate || endDate) && (
                <span className="inline-flex items-center gap-1 rounded-lg border border-orange-500/25 bg-orange-500/10 px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-orange-800 dark:text-orange-200">
                  <CalendarDays className="h-3 w-3" aria-hidden="true" />
                  {startDate && endDate
                    ? `${formatDisplayDate(startDate)} ถึง ${formatDisplayDate(endDate)}`
                    : startDate
                      ? `ตั้งแต่ ${formatDisplayDate(startDate)}`
                      : `ถึง ${formatDisplayDate(endDate)}`}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-orange-700 transition hover:text-rose-600 dark:text-amber-300 dark:hover:text-rose-400"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              ล้างตัวกรองทั้งหมด
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function formatDisplayDate(value: string) {
  if (!value) return '-';

  const [year, month, day] = value.split('-').map(Number);

  if (!year || !month || !day) {
    return '-';
  }

  return new Intl.DateTimeFormat('th-TH', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(year, month - 1, day));
}

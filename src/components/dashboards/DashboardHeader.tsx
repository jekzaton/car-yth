'use client';

import { useRef } from 'react';
import {
  AlertCircle,
  CalendarDays,
  CarFront,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react';

type DashboardHeaderProps = {
  startDate: string;
  endDate: string;
  isLoading: boolean;
  error?: string | null;

  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  onThisMonth: () => void;
  onApplyDate: () => void;
  onRefresh: () => void;
};

export default function DashboardHeader({
  startDate,
  endDate,
  isLoading,
  error,
  onStartDateChange,
  onEndDateChange,
  onThisMonth,
  onApplyDate,
  onRefresh,
}: DashboardHeaderProps) {
  return (
    <section className="border-border/80 bg-card text-card-foreground relative overflow-hidden rounded-3xl border shadow-sm">
      {/* TOP GRADIENT ACCENT BAR */}
      <div
        aria-hidden="true"
        className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600"
      />

      {/* =====================================================
          HERO BANNER (BLUE - INDIGO - VIOLET)
      ====================================================== */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 py-6 text-white sm:px-7 lg:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 h-60 w-60 rounded-full bg-white/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-52 w-52 rounded-full bg-violet-400/20 blur-3xl"
        />

        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* TITLE */}
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/25 bg-white/15 shadow-lg ring-1 ring-inset ring-white/20 backdrop-blur-md">
              <CarFront
                className="h-7 w-7"
                strokeWidth={2.2}
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-50 ring-1 ring-inset ring-white/25">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Vehicle Expense Dashboard
                </span>
              </div>

              <h1 className="mt-1.5 text-xl font-extrabold tracking-tight sm:text-2xl lg:text-3xl">
                ภาพรวมค่าใช้จ่ายรถยนต์
              </h1>

              <p className="mt-1 text-xs text-blue-100 sm:text-sm">
                ติดตามค่าน้ำมันเชื้อเพลิงและค่าซ่อมบำรุงยานพาหนะตามช่วงวันที่
              </p>
            </div>
          </div>

          {/* REFRESH BUTTON */}
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className="bg-white/12 inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-white/25 px-4 text-xs font-bold text-white shadow-sm backdrop-blur transition-all hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm lg:self-auto"
          >
            <RefreshCw
              className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{isLoading ? 'กำลังโหลด...' : 'รีเฟรชข้อมูล'}</span>
          </button>
        </div>
      </div>

      {/* =====================================================
          DATE FILTER BAR
      ====================================================== */}
      <div className="bg-gradient-to-br from-blue-500/[0.04] via-indigo-500/[0.02] to-transparent p-5 lg:px-8 lg:py-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          {/* LABEL */}
          <div className="shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/15 to-indigo-500/15 text-blue-700 ring-1 ring-inset ring-blue-500/25 dark:text-blue-300">
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
              </div>

              <div>
                <h2 className="text-foreground text-sm font-extrabold">
                  ช่วงวันที่แสดงผล
                </h2>
                <p className="text-muted-foreground text-xs">
                  สรุปตัวเลข KPI และกราฟทั้งหมดจะคำนวณจากช่วงวันที่ที่เลือก
                </p>
              </div>
            </div>
          </div>

          {/* CONTROLS */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_auto] sm:items-center">
            <DateInput
              value={startDate}
              max={endDate || undefined}
              ariaLabel="วันที่เริ่มต้น"
              onChange={onStartDateChange}
            />

            <span className="text-muted-foreground text-center text-xs font-semibold">
              ถึง
            </span>

            <DateInput
              value={endDate}
              min={startDate || undefined}
              ariaLabel="วันที่สิ้นสุด"
              onChange={onEndDateChange}
            />

            <button
              type="button"
              onClick={onThisMonth}
              disabled={isLoading}
              className="border-border bg-background text-foreground shadow-2xs inline-flex h-11 items-center justify-center whitespace-nowrap rounded-xl border px-4 text-xs font-bold transition-all hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm dark:hover:text-blue-300"
            >
              เดือนนี้
            </button>

            <button
              type="button"
              onClick={onApplyDate}
              disabled={isLoading}
              className="inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 text-xs font-bold text-white shadow-md shadow-blue-600/25 ring-1 ring-inset ring-white/20 transition-all hover:-translate-y-0.5 hover:from-blue-700 hover:via-indigo-700 hover:to-violet-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
            >
              {isLoading ? (
                <RefreshCw
                  className="h-4 w-4 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <Search className="h-4 w-4" aria-hidden="true" />
              )}
              <span>แสดงผล</span>
            </button>
          </div>
        </div>

        {/* ERROR CALLOUT */}
        {error && (
          <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-xs font-semibold text-rose-700 sm:text-sm dark:text-rose-200">
            <AlertCircle
              className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400"
              aria-hidden="true"
            />
            <span>{error}</span>
          </div>
        )}
      </div>
    </section>
  );
}

type DateInputProps = {
  value: string;
  min?: string;
  max?: string;
  ariaLabel: string;
  onChange: (value: string) => void;
};

function DateInput({ value, min, max, ariaLabel, onChange }: DateInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const openPicker = () => {
    const input = inputRef.current;
    if (!input) return;

    try {
      input.showPicker();
    } catch {
      input.focus();
    }
  };

  return (
    <div className="group relative">
      <input
        ref={inputRef}
        type="date"
        aria-label={ariaLabel}
        value={value}
        min={min}
        max={max}
        onClick={openPicker}
        onChange={(event) => onChange(event.target.value)}
        className="input-date-icon border-border bg-background text-foreground shadow-2xs h-11 w-full cursor-pointer rounded-xl border px-3.5 pr-11 text-xs font-bold tabular-nums outline-none transition-all hover:border-blue-500/40 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 sm:text-sm"
      />

      <button
        type="button"
        tabIndex={-1}
        onClick={openPicker}
        className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 transition-all hover:bg-gradient-to-r hover:from-blue-600 hover:to-indigo-600 hover:text-white dark:text-blue-400"
        aria-label={ariaLabel}
      >
        <CalendarDays className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

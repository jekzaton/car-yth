'use client';

import { useRef, useState, type ReactNode } from 'react';
import {
  CalendarDays,
  CarFront,
  CircleDollarSign,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';

type MaintainHeaderProps = {
  search: string;

  startDate: string;
  endDate: string;

  total: number;
  totalCars: number;
  totalPrice: number;

  isLoading: boolean;

  onSearchChange: (value: string) => void;
  onDateChange: (startDate: string, endDate: string) => void;

  onRefresh: () => void;
  onCreate: () => void;
};

export default function MaintainHeader({
  search,
  startDate,
  endDate,
  total,
  totalCars,
  totalPrice,
  isLoading,
  onSearchChange,
  onDateChange,
  onRefresh,
  onCreate,
}: MaintainHeaderProps) {
  return (
    <section className="border-border/80 bg-card text-card-foreground relative overflow-hidden rounded-3xl border shadow-sm">
      {/* TOP GRADIENT ACCENT BAR */}
      <div
        aria-hidden="true"
        className="h-1.5 w-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500"
      />

      {/* AMBIENT BACKGROUND GLOW */}
      <div
        aria-hidden="true"
        className="bg-amber-500/12 pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-orange-500/10 blur-3xl"
      />

      <div className="relative space-y-5 bg-gradient-to-br from-amber-500/[0.06] via-orange-500/[0.02] to-transparent p-5 sm:p-6">
        {/* ===================================================
            1. TITLE + PRIMARY ACTIONS
        ==================================================== */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* LEFT: ICON & HEADING */}
          <div className="flex items-center gap-4">
            <div className="h-13 w-13 relative flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 text-white shadow-lg shadow-orange-500/25 ring-1 ring-inset ring-white/30 sm:h-14 sm:w-14">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-t from-black/15 via-transparent to-white/25"
              />
              <Wrench
                className="drop-shadow-2xs relative h-6 w-6 sm:h-7 sm:w-7"
                strokeWidth={2.2}
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="bg-gradient-to-r from-slate-900 via-amber-950 to-orange-900 bg-clip-text text-xl font-extrabold tracking-tight text-transparent sm:text-2xl dark:from-white dark:via-amber-100 dark:to-orange-200">
                  การซ่อมบำรุงรถยนต์
                </h1>

                <span className="shadow-2xs inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-500/25 bg-gradient-to-r from-amber-500/15 via-orange-500/15 to-rose-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:border-amber-400/25 dark:text-amber-200">
                  <Sparkles
                    className="h-3 w-3 text-amber-600 dark:text-amber-400"
                    aria-hidden="true"
                  />
                  ประวัติซ่อม & อะไหล่
                </span>
              </div>

              <p className="text-muted-foreground mt-1 text-xs sm:text-sm">
                จัดการประวัติการซ่อมบำรุง ตรวจเช็กตามระยะ และค่าใช้จ่ายยานพาหนะ
              </p>
            </div>
          </div>

          {/* RIGHT: REFRESH + CREATE BUTTONS */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onRefresh}
              disabled={isLoading}
              className="border-border bg-background text-muted-foreground shadow-2xs inline-flex h-11 items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-all hover:border-amber-500/35 hover:bg-amber-500/10 hover:text-amber-800 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm dark:hover:text-amber-300"
            >
              <RefreshCw
                className={`h-4 w-4 ${isLoading ? 'animate-spin text-amber-500' : ''}`}
                aria-hidden="true"
              />
              <span>รีเฟรช</span>
            </button>

            <button
              type="button"
              onClick={onCreate}
              className="group inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 px-5 text-xs font-bold text-white shadow-md shadow-orange-500/25 ring-1 ring-inset ring-white/25 transition-all duration-200 hover:-translate-y-0.5 hover:from-amber-600 hover:via-orange-600 hover:to-rose-600 hover:shadow-lg hover:shadow-orange-500/30 active:translate-y-0 sm:flex-initial sm:text-sm"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/25 transition-transform group-hover:scale-105">
                <Plus
                  className="h-4 w-4"
                  strokeWidth={2.5}
                  aria-hidden="true"
                />
              </span>
              <span>เพิ่มข้อมูลซ่อมบำรุง</span>
            </button>
          </div>
        </div>

        {/* ===================================================
            2. KPI STAT CARDS (3 COLUMNS)
        ==================================================== */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <StatCard
            icon={<Settings className="h-5 w-5" aria-hidden="true" />}
            label="รายการซ่อมบำรุงทั้งหมด"
            value={`${total.toLocaleString('th-TH')} รายการ`}
            accentClass="from-amber-500 to-orange-500"
            iconBgClass="from-amber-500/15 to-orange-500/15 text-amber-700 ring-amber-500/25 dark:text-amber-300"
            isLoading={isLoading}
          />

          <StatCard
            icon={<CarFront className="h-5 w-5" aria-hidden="true" />}
            label="รถยนต์ที่มีประวัติซ่อม"
            value={`${totalCars.toLocaleString('th-TH')} คัน`}
            accentClass="from-orange-500 to-rose-500"
            iconBgClass="from-orange-500/15 to-rose-500/15 text-orange-700 ring-orange-500/25 dark:text-orange-300"
            isLoading={isLoading}
          />

          <StatCard
            icon={<CircleDollarSign className="h-5 w-5" aria-hidden="true" />}
            label="ค่าใช้จ่ายซ่อมบำรุงรวม"
            value={`${formatMoney(totalPrice)} บาท`}
            accentClass="from-rose-500 to-red-600"
            iconBgClass="from-rose-500/15 to-red-500/15 text-rose-700 ring-rose-500/25 dark:text-rose-300"
            valueClass="bg-gradient-to-r from-amber-700 via-orange-700 to-rose-700 bg-clip-text text-transparent dark:from-amber-300 dark:via-orange-200 dark:to-rose-300"
            isLoading={isLoading}
          />
        </div>

        {/* ===================================================
            3. SEARCH + DATE RANGE FILTER (KEY RESET PATTERN - NO EFFECT)
        ==================================================== */}
        <MaintainFilterBar
          key={`${startDate}|${endDate}`}
          search={search}
          startDate={startDate}
          endDate={endDate}
          onSearchChange={onSearchChange}
          onDateChange={onDateChange}
        />
      </div>
    </section>
  );
}

// ============================================================
// FILTER BAR (ซิงก์ค่าผ่าน key แทน useEffect)
// ============================================================

function MaintainFilterBar({
  search,
  startDate,
  endDate,
  onSearchChange,
  onDateChange,
}: {
  search: string;
  startDate: string;
  endDate: string;
  onSearchChange: (value: string) => void;
  onDateChange: (startDate: string, endDate: string) => void;
}) {
  const [tempStartDate, setTempStartDate] = useState(startDate);
  const [tempEndDate, setTempEndDate] = useState(endDate);

  const startDateRef = useRef<HTMLInputElement>(null);
  const endDateRef = useRef<HTMLInputElement>(null);

  const openDatePicker = (ref: React.RefObject<HTMLInputElement | null>) => {
    const input = ref.current;
    if (!input) return;

    try {
      input.showPicker();
    } catch {
      input.focus();
    }
  };

  const isInvalidRange = Boolean(
    tempStartDate && tempEndDate && tempStartDate > tempEndDate,
  );
  const hasDateFilter = Boolean(startDate || endDate);
  const hasAnyFilter = Boolean(
    search.trim() || hasDateFilter || tempStartDate || tempEndDate,
  );

  const handleApplyDate = () => {
    if (isInvalidRange) return;
    onDateChange(tempStartDate, tempEndDate);
  };

  const handleClearDate = () => {
    setTempStartDate('');
    setTempEndDate('');
    onDateChange('', '');
  };

  const handleResetAll = () => {
    if (search) onSearchChange('');
    handleClearDate();
  };

  return (
    <div className="border-border/70 bg-muted/25 rounded-2xl border p-3.5 sm:p-4">
      <div className="grid gap-3 lg:grid-cols-12 lg:items-end">
        {/* SEARCH INPUT */}
        <div className="lg:col-span-4">
          <label
            htmlFor="maintain-search-input"
            className="text-muted-foreground mb-1.5 flex items-center gap-1.5 text-xs font-semibold"
          >
            <Search className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
            ค้นหาข้อมูล
          </label>

          <div className="relative">
            <Search
              className="text-muted-foreground pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
              aria-hidden="true"
            />

            <input
              id="maintain-search-input"
              type="text"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="ค้นหา รถ, ทะเบียน, ผู้ดำเนินการ, รายการซ่อม..."
              className={`border-border bg-background text-foreground placeholder:text-muted-foreground shadow-2xs h-11 w-full rounded-xl border pl-10 text-sm outline-none transition-all hover:border-amber-500/40 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 ${
                search ? 'pr-10' : 'pr-4'
              }`}
            />

            {search && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="ล้างคำค้นหา"
                title="ล้างคำค้นหา"
                className="text-muted-foreground absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg transition hover:bg-rose-500/10 hover:text-rose-600"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* START DATE */}
        <div className="sm:col-span-6 lg:col-span-3">
          <label
            htmlFor="maintain-start-date"
            className="text-muted-foreground mb-1.5 flex items-center gap-1.5 text-xs font-semibold"
          >
            <CalendarDays
              className="h-3.5 w-3.5 text-amber-500"
              aria-hidden="true"
            />
            ตั้งแต่วันที่
          </label>

          <div className="relative">
            <CalendarDays
              className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-amber-500"
              aria-hidden="true"
            />

            <input
              id="maintain-start-date"
              ref={startDateRef}
              type="date"
              value={tempStartDate}
              onChange={(event) => setTempStartDate(event.target.value)}
              onClick={() => openDatePicker(startDateRef)}
              max={tempEndDate || undefined}
              aria-label="วันที่เริ่มต้น"
              className="border-border bg-background text-foreground shadow-2xs h-11 w-full cursor-pointer rounded-xl border pl-10 pr-3 text-sm font-medium tabular-nums outline-none transition-all hover:border-amber-500/40 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10"
            />
          </div>
        </div>

        {/* END DATE */}
        <div className="sm:col-span-6 lg:col-span-3">
          <label
            htmlFor="maintain-end-date"
            className="text-muted-foreground mb-1.5 flex items-center gap-1.5 text-xs font-semibold"
          >
            <CalendarDays
              className="h-3.5 w-3.5 text-orange-500"
              aria-hidden="true"
            />
            ถึงวันที่
          </label>

          <div className="relative">
            <CalendarDays
              className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-orange-500"
              aria-hidden="true"
            />

            <input
              id="maintain-end-date"
              ref={endDateRef}
              type="date"
              value={tempEndDate}
              onChange={(event) => setTempEndDate(event.target.value)}
              onClick={() => openDatePicker(endDateRef)}
              min={tempStartDate || undefined}
              aria-label="วันที่สิ้นสุด"
              className="border-border bg-background text-foreground shadow-2xs h-11 w-full cursor-pointer rounded-xl border pl-10 pr-3 text-sm font-medium tabular-nums outline-none transition-all hover:border-orange-500/40 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
            />
          </div>
        </div>

        {/* APPLY + CLEAR BUTTONS */}
        <div className="flex items-center gap-2 lg:col-span-2">
          <button
            type="button"
            onClick={handleApplyDate}
            disabled={isInvalidRange}
            className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-3.5 text-xs font-bold text-white shadow-sm shadow-orange-500/20 transition-all hover:from-amber-600 hover:to-orange-600 hover:shadow-md disabled:pointer-events-none disabled:opacity-45"
          >
            <Search
              className="h-3.5 w-3.5 shrink-0"
              strokeWidth={2.5}
              aria-hidden="true"
            />
            <span>ค้นหา</span>
          </button>

          {hasAnyFilter && (
            <button
              type="button"
              onClick={handleResetAll}
              title="ล้างตัวกรองทั้งหมด"
              aria-label="ล้างตัวกรองทั้งหมด"
              className="border-border bg-background text-muted-foreground shadow-2xs inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-all hover:border-rose-500/35 hover:bg-rose-500/10 hover:text-rose-600"
            >
              <X className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="lg:hidden 2xl:inline">ล้าง</span>
            </button>
          )}
        </div>
      </div>

      {/* ACTIVE FILTER CHIPS */}
      {(hasDateFilter || search.trim()) && (
        <div className="border-border/60 mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground text-[11px] font-medium">
              ตัวกรองที่ใช้งาน:
            </span>

            {search.trim() && (
              <span className="inline-flex items-center gap-1 rounded-lg border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-800 dark:text-amber-200">
                คำค้น: &ldquo;{search.trim()}&rdquo;
              </span>
            )}

            {hasDateFilter && (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-orange-500/20 bg-orange-500/10 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-orange-800 dark:text-orange-200">
                <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {startDate ? formatFilterDate(startDate) : 'เริ่มต้น'}
                </span>
                <span className="opacity-50">—</span>
                <span>{endDate ? formatFilterDate(endDate) : 'ปัจจุบัน'}</span>
                <button
                  type="button"
                  onClick={handleClearDate}
                  title="ยกเลิกตัวกรองวันที่"
                  aria-label="ยกเลิกตัวกรองวันที่"
                  className="ml-0.5 flex h-4 w-4 items-center justify-center rounded transition hover:bg-orange-500/20"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleResetAll}
            className="text-[11px] font-semibold text-orange-700 transition hover:text-rose-600 dark:text-amber-300 dark:hover:text-rose-400"
          >
            ล้างตัวกรองทั้งหมด
          </button>
        </div>
      )}
    </div>
  );
}

// ============================================================
// STAT CARD
// ============================================================

function StatCard({
  icon,
  label,
  value,
  accentClass,
  iconBgClass,
  valueClass = 'text-foreground',
  isLoading = false,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  accentClass: string;
  iconBgClass: string;
  valueClass?: string;
  isLoading?: boolean;
}) {
  return (
    <div className="border-border/80 bg-card/85 shadow-2xs group relative overflow-hidden rounded-2xl border p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-500/30 hover:shadow-md">
      {/* SUBTLE TOP ACCENT */}
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r opacity-75 transition-opacity group-hover:opacity-100 ${accentClass}`}
      />

      <div className="flex items-center gap-3.5">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ring-1 ring-inset transition-transform duration-200 group-hover:scale-105 ${iconBgClass}`}
        >
          {icon}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-muted-foreground truncate text-xs font-medium">
            {label}
          </p>

          {isLoading ? (
            <div className="bg-muted mt-1.5 h-5 w-28 animate-pulse rounded-md" />
          ) : (
            <p
              className={`mt-0.5 truncate text-base font-extrabold tabular-nums sm:text-lg ${valueClass}`}
            >
              {value}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// FORMATTERS
// ============================================================

function formatMoney(value: number | string | null | undefined): string {
  const amount = Number(value ?? 0);

  if (!Number.isFinite(amount)) {
    return '0.00';
  }

  return new Intl.NumberFormat('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatFilterDate(value: string): string {
  if (!value) return '-';

  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return value;

  const date = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
  );

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat('th-TH', {
    day: '2-digit',
    month: 'short',
    year: '2-digit',
  }).format(date);
}

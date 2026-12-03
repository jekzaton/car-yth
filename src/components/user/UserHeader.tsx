'use client';

import { useRef, type ReactNode } from 'react';
import {
  CirclePlus,
  Download,
  FileSpreadsheet,
  LoaderCircle,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UserRoundPlus,
  Users,
  UserX,
  X,
} from 'lucide-react';
import { useRouter } from 'next/navigation';

import type { UserStatus } from '@/types/userCarType';

interface UserHeaderProps {
  search: string;
  onSearchChange: (value: string) => void;

  statusFilter: 'all' | UserStatus;
  onStatusFilterChange: (value: 'all' | UserStatus) => void;

  totalUsers: number;
  countActive: number;
  countInactive: number;

  onImportExcel: (file: File) => void;
  isImporting?: boolean;
}

export default function UserHeader({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  totalUsers,
  countActive,
  countInactive,
  onImportExcel,
  isImporting = false,
}: UserHeaderProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSelectFile = () => {
    if (isImporting) return;
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    onImportExcel(file);
    event.target.value = '';
  };

  const hasFilter = Boolean(search.trim() || statusFilter !== 'all');

  const handleResetFilters = () => {
    if (search) onSearchChange('');
    if (statusFilter !== 'all') onStatusFilterChange('all');
  };

  return (
    <section className="border-border/80 bg-card text-card-foreground relative overflow-hidden rounded-3xl border shadow-sm">
      {/* TOP GRADIENT ACCENT BAR */}
      <div
        aria-hidden="true"
        className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600"
      />

      {/* AMBIENT BACKGROUND GLOW */}
      <div
        aria-hidden="true"
        className="bg-blue-500/12 pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-indigo-500/10 blur-3xl"
      />

      <div className="relative space-y-5 bg-gradient-to-br from-blue-500/[0.06] via-indigo-500/[0.02] to-transparent p-5 sm:p-6">
        {/* ===================================================
            1. TITLE + PRIMARY ACTIONS
        ==================================================== */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* LEFT: ICON & TITLE */}
          <div className="flex items-center gap-4">
            <div className="h-13 w-13 relative flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white shadow-lg shadow-blue-600/25 ring-1 ring-inset ring-white/30 sm:h-14 sm:w-14">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-t from-black/15 via-transparent to-white/25"
              />
              <UserRoundPlus
                className="drop-shadow-2xs relative h-6 w-6 sm:h-7 sm:w-7"
                strokeWidth={2.2}
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-900 bg-clip-text text-xl font-extrabold tracking-tight text-transparent sm:text-2xl dark:from-white dark:via-blue-100 dark:to-indigo-200">
                  จัดการผู้ดูแลระบบ
                </h1>

                <span className="shadow-2xs inline-flex shrink-0 items-center gap-1 rounded-full border border-blue-500/25 bg-gradient-to-r from-blue-500/15 via-indigo-500/15 to-violet-500/15 px-2.5 py-0.5 text-[11px] font-bold text-blue-800 dark:border-blue-400/25 dark:text-blue-200">
                  <Sparkles
                    className="h-3 w-3 text-blue-600 dark:text-blue-400"
                    aria-hidden="true"
                  />
                  สิทธิ์ & บัญชีผู้ใช้
                </span>
              </div>

              <p className="text-muted-foreground mt-1 text-xs sm:text-sm">
                จัดการรายชื่อผู้ใช้งาน สิทธิ์การเข้าถึงระบบ
                และนำเข้าข้อมูลจากไฟล์ Excel
              </p>
            </div>
          </div>

          {/* RIGHT: TEMPLATE + IMPORT + CREATE */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* DOWNLOAD TEMPLATE */}
            <a
              href="/templates/template-car-user.xlsx"
              download="template-car-user.xlsx"
              className="border-border bg-background text-foreground shadow-2xs group inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-700 hover:shadow-md active:translate-y-0 sm:flex-initial sm:text-sm dark:hover:text-blue-300"
            >
              <Download
                className="h-4 w-4 shrink-0 text-blue-600 transition-transform duration-200 group-hover:translate-y-0.5 dark:text-blue-400"
                aria-hidden="true"
              />
              <span>Template</span>
            </a>

            {/* IMPORT EXCEL */}
            <div className="flex-1 sm:flex-initial">
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileChange}
                className="hidden"
              />

              <button
                type="button"
                onClick={handleSelectFile}
                disabled={isImporting}
                className="shadow-2xs from-emerald-500/12 to-teal-500/12 group inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-gradient-to-r px-4 text-xs font-bold text-emerald-800 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/50 hover:from-emerald-500/20 hover:to-teal-500/20 hover:shadow-md active:translate-y-0 disabled:pointer-events-none disabled:opacity-60 sm:w-auto sm:text-sm dark:border-emerald-400/25 dark:text-emerald-200"
              >
                {isImporting ? (
                  <LoaderCircle
                    className="h-4 w-4 shrink-0 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <FileSpreadsheet
                    className="h-4 w-4 shrink-0 text-emerald-600 transition-transform duration-200 group-hover:scale-110 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                )}
                <span>{isImporting ? 'กำลังนำเข้า...' : 'นำเข้า Excel'}</span>
              </button>
            </div>

            {/* ADD USER */}
            <button
              type="button"
              onClick={() => router.push('/users/create')}
              className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 text-xs font-bold text-white shadow-md shadow-blue-600/25 ring-1 ring-inset ring-white/25 transition-all duration-200 hover:-translate-y-0.5 hover:from-blue-700 hover:via-indigo-700 hover:to-violet-700 hover:shadow-lg hover:shadow-blue-600/30 active:translate-y-0 sm:w-auto sm:text-sm"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/25 transition-transform group-hover:scale-105">
                <CirclePlus
                  className="h-4 w-4"
                  strokeWidth={2.5}
                  aria-hidden="true"
                />
              </span>
              <span>เพิ่มผู้ใช้งาน</span>
            </button>
          </div>
        </div>

        {/* ===================================================
            2. KPI STAT CARDS (CLICKABLE TO FILTER STATUS)
        ==================================================== */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <StatCard
            icon={<Users className="h-5 w-5" aria-hidden="true" />}
            label="ผู้ใช้งานทั้งหมด"
            value={`${totalUsers.toLocaleString('th-TH')} บัญชี`}
            accentClass="from-blue-500 to-indigo-500"
            iconBgClass="from-blue-500/15 to-indigo-500/15 text-blue-700 ring-blue-500/25 dark:text-blue-300"
            isActive={statusFilter === 'all'}
            onClick={() => onStatusFilterChange('all')}
          />

          <StatCard
            icon={<UserCheck className="h-5 w-5" aria-hidden="true" />}
            label="สถานะใช้งาน (Active)"
            value={`${countActive.toLocaleString('th-TH')} บัญชี`}
            accentClass="from-emerald-500 to-teal-500"
            iconBgClass="from-emerald-500/15 to-teal-500/15 text-emerald-700 ring-emerald-500/25 dark:text-emerald-300"
            valueClass="text-emerald-700 dark:text-emerald-300"
            isActive={statusFilter === 'active'}
            onClick={() => onStatusFilterChange('active')}
          />

          <StatCard
            icon={<UserX className="h-5 w-5" aria-hidden="true" />}
            label="สถานะไม่ใช้งาน (Inactive)"
            value={`${countInactive.toLocaleString('th-TH')} บัญชี`}
            accentClass="from-rose-500 to-red-600"
            iconBgClass="from-rose-500/15 to-red-500/15 text-rose-700 ring-rose-500/25 dark:text-rose-300"
            valueClass="text-rose-700 dark:text-rose-300"
            isActive={statusFilter === 'inactive'}
            onClick={() => onStatusFilterChange('inactive')}
          />
        </div>

        {/* ===================================================
            3. SEARCH + STATUS FILTER BAR
        ==================================================== */}
        <div className="border-border/70 bg-muted/25 rounded-2xl border p-3.5 sm:p-4">
          <div className="grid gap-3 md:grid-cols-12 md:items-end">
            {/* SEARCH INPUT */}
            <div className="md:col-span-7 lg:col-span-8">
              <label
                htmlFor="user-search-input"
                className="text-muted-foreground mb-1.5 flex items-center gap-1.5 text-xs font-semibold"
              >
                <Search
                  className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400"
                  aria-hidden="true"
                />
                ค้นหาผู้ใช้งาน
              </label>

              <div className="relative">
                <Search
                  className="text-muted-foreground pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                  aria-hidden="true"
                />

                <input
                  id="user-search-input"
                  type="text"
                  value={search}
                  onChange={(event) => onSearchChange(event.target.value)}
                  placeholder="ค้นหาเลขบัตรประชาชน (CID), ชื่อ-นามสกุล, หน่วยงาน หรือตำแหน่ง..."
                  className={`border-border bg-background text-foreground placeholder:text-muted-foreground shadow-2xs h-11 w-full rounded-xl border pl-10 text-sm outline-none transition-all hover:border-blue-500/40 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 ${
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

            {/* STATUS SELECT + RESET */}
            <div className="flex items-end gap-2 md:col-span-5 lg:col-span-4">
              <div className="min-w-0 flex-1">
                <label
                  htmlFor="user-status-filter"
                  className="text-muted-foreground mb-1.5 flex items-center gap-1.5 text-xs font-semibold"
                >
                  <ShieldCheck
                    className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400"
                    aria-hidden="true"
                  />
                  กรองตามสถานะ
                </label>

                <select
                  id="user-status-filter"
                  value={statusFilter}
                  onChange={(event) =>
                    onStatusFilterChange(
                      event.target.value as 'all' | UserStatus,
                    )
                  }
                  className="border-border bg-background text-foreground shadow-2xs h-11 w-full cursor-pointer rounded-xl border px-3.5 text-sm font-semibold outline-none transition-all hover:border-indigo-500/40 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                >
                  <option value="all">ทุกสถานะ ({totalUsers})</option>
                  <option value="active">ใช้งาน ({countActive})</option>
                  <option value="inactive">ไม่ใช้งาน ({countInactive})</option>
                </select>
              </div>

              {hasFilter && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  title="ล้างตัวกรองทั้งหมด"
                  aria-label="ล้างตัวกรองทั้งหมด"
                  className="border-border bg-background text-muted-foreground shadow-2xs inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-all hover:border-rose-500/35 hover:bg-rose-500/10 hover:text-rose-600"
                >
                  <X className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>ล้าง</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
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
  isActive = false,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  accentClass: string;
  iconBgClass: string;
  valueClass?: string;
  isActive?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative overflow-hidden rounded-2xl border p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
        isActive
          ? 'to-card border-blue-500/45 bg-gradient-to-br from-blue-500/[0.08] via-indigo-500/[0.04] shadow-sm ring-2 ring-blue-500/15'
          : 'border-border/80 bg-card/85 shadow-2xs hover:border-blue-500/30'
      }`}
    >
      {/* TOP ACCENT */}
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r transition-opacity ${
          isActive ? 'opacity-100' : 'opacity-65 group-hover:opacity-100'
        } ${accentClass}`}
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
          <p
            className={`mt-0.5 truncate text-base font-extrabold tabular-nums sm:text-lg ${valueClass}`}
          >
            {value}
          </p>
        </div>
      </div>
    </button>
  );
}

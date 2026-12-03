'use client';

import {
  CalendarDays,
  CarFront,
  Pencil,
  SearchX,
  Sparkles,
  Trash2,
  UserRound,
  Wallet,
  Wrench,
} from 'lucide-react';

import type { CarMaintainItem } from '@/types/carMaintainType';
import TablePagination from '@/components/common/TablePagination';
import HorizontalScrollWrapper from '@/components/common/HorizontalScrollWrapper';

type MaintainTableItem = CarMaintainItem & {
  carName?: string | null;
  carBrandName?: string | null;
};

type MaintainTableProps = {
  data: MaintainTableItem[];

  isLoading: boolean;

  currentPage: number;
  rowsPerPage: number;
  totalPages: number;
  totalItems: number;

  onPageChange: (page: number) => void;
  onRowsPerPageChange: (rows: number) => void;

  onEdit: (item: MaintainTableItem) => void;
  onDelete: (item: MaintainTableItem) => void;
};

const thClass =
  'border-b border-border/80 bg-gradient-to-b from-muted/90 to-muted/60 px-4 py-3.5 text-left text-xs font-semibold tracking-wide text-muted-foreground backdrop-blur-md';

const tdClass = 'px-4 py-3.5 align-top';

function getTableScrollHeightClass(
  rowsPerPage: number,
  visibleCount: number,
  isLoading: boolean,
): string {
  const baseMinHeight = 'min-h-[380px] xl:min-h-[420px]';

  if (isLoading || visibleCount === 0) {
    return `${baseMinHeight} h-auto`;
  }

  if (rowsPerPage <= 10 || visibleCount <= 10) {
    return `${baseMinHeight} h-auto max-h-none`;
  }

  if (rowsPerPage <= 50) {
    return `${baseMinHeight} max-h-[72vh]`;
  }

  return `${baseMinHeight} max-h-[78vh]`;
}

export default function MaintainTable({
  data,
  isLoading,
  currentPage,
  rowsPerPage,
  totalPages,
  totalItems,
  onPageChange,
  onRowsPerPageChange,
  onEdit,
  onDelete,
}: MaintainTableProps) {
  const safeTotalPages = Math.max(totalPages, 1);
  const safeCurrentPage = Math.min(Math.max(currentPage, 1), safeTotalPages);

  const scrollContainerHeightClass = getTableScrollHeightClass(
    rowsPerPage,
    data.length,
    isLoading,
  );

  return (
    <section className="border-border/80 bg-card relative flex min-w-0 flex-col overflow-hidden rounded-2xl border shadow-sm transition-all duration-300">
      {/* TOP GRADIENT ACCENT LINE */}
      <div
        aria-hidden="true"
        className="h-1 w-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500"
      />

      {/* TABLE SECTION HEADER */}
      <div className="border-border/80 flex flex-wrap items-center justify-between gap-3 border-b bg-gradient-to-r from-amber-500/[0.06] via-orange-500/[0.03] to-transparent px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 text-white shadow-md shadow-orange-500/20 ring-1 ring-inset ring-white/25">
            <Wrench className="h-5 w-5" aria-hidden="true" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="bg-gradient-to-r from-slate-900 via-amber-950 to-orange-900 bg-clip-text text-sm font-extrabold tracking-tight text-transparent sm:text-base dark:from-white dark:via-amber-100 dark:to-orange-200">
                ตารางประวัติการซ่อมบำรุงยานพาหนะ
              </h2>

              <span className="shadow-2xs hidden items-center gap-1 rounded-full border border-amber-500/25 bg-gradient-to-r from-amber-500/15 to-orange-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-amber-800 sm:inline-flex dark:border-amber-400/25 dark:text-amber-200">
                <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                ซ่อมบำรุง & ค่าใช้จ่าย
              </span>
            </div>

            <p className="text-muted-foreground text-xs">
              รายละเอียดวันที่ดำเนินการซ่อม รายการอะไหล่ ผู้รับผิดชอบ
              และยอดค่าใช้จ่าย
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="border-border/70 bg-background/80 text-muted-foreground hidden rounded-xl border px-3 py-1.5 text-xs font-medium tabular-nums sm:inline-flex">
            หน้าละ{' '}
            <strong className="mx-1 text-orange-700 dark:text-amber-300">
              {rowsPerPage}
            </strong>{' '}
            รายการ
          </span>

          <div className="shadow-2xs inline-flex items-center gap-2 rounded-xl border border-amber-500/25 bg-gradient-to-r from-amber-500/10 to-orange-500/10 px-3 py-1.5 text-xs font-semibold">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            <span className="text-muted-foreground">ทั้งหมด</span>
            <span className="tabular-nums text-orange-700 dark:text-amber-300">
              {isLoading ? '...' : totalItems.toLocaleString('th-TH')}
            </span>
            <span className="text-muted-foreground">รายการ</span>
          </div>
        </div>
      </div>

      {/* ================= DESKTOP TABLE (AUTO-FIT HEIGHT BY PAGINATION) ================= */}
      <div className="hidden flex-1 xl:block">
        <div
          className={`w-full overflow-x-auto overflow-y-auto overscroll-contain transition-all duration-300 ${scrollContainerHeightClass}`}
        >
          <HorizontalScrollWrapper
            heightClassName={scrollContainerHeightClass}
            theme="emerald" // หรือ "amber" สำหรับหน้าซ่อมบำรุง/เติมน้ำมัน
          >
            <table className="w-full min-w-[1140px] border-collapse">
              <thead className="sticky top-0 z-10 shadow-[0_1px_0_0_var(--border)]">
                <tr>
                  <th className={`${thClass} w-14 text-center`}>#</th>
                  <th className={`${thClass} min-w-60`}>รถยนต์ / ทะเบียน</th>
                  <th className={`${thClass} min-w-80`}>
                    วันที่ / รายละเอียดการซ่อมบำรุง
                  </th>
                  <th className={`${thClass} min-w-48`}>ผู้ดำเนินการ</th>
                  <th className={`${thClass} min-w-40 text-right`}>
                    ค่าใช้จ่าย
                  </th>
                  <th className={`${thClass} w-36 text-right`}>จัดการ</th>
                </tr>
              </thead>

              <tbody className="divide-border/70 divide-y">
                {isLoading ? (
                  <DesktopSkeletonRows rows={Math.min(rowsPerPage, 5)} />
                ) : data.length === 0 ? (
                  <EmptyTableRow />
                ) : (
                  data.map((item, index) => {
                    const rowNumber =
                      (safeCurrentPage - 1) * rowsPerPage + index + 1;

                    return (
                      <tr
                        key={item.id}
                        className="group transition-colors duration-150 hover:bg-gradient-to-r hover:from-amber-500/[0.04] hover:via-orange-500/[0.02] hover:to-transparent"
                      >
                        {/* NUMBER */}
                        <td className={`${tdClass} text-center`}>
                          <span className="border-border/60 bg-muted/60 text-muted-foreground inline-flex h-7 min-w-7 items-center justify-center rounded-lg border px-1.5 text-xs font-semibold tabular-nums transition-colors group-hover:border-amber-500/35 group-hover:bg-amber-500/10 group-hover:text-amber-800 dark:group-hover:text-amber-300">
                            {rowNumber}
                          </span>
                        </td>

                        {/* CAR */}
                        <td className={tdClass}>
                          <CarCell item={item} />
                        </td>

                        {/* DATE + DETAIL */}
                        <td className={`${tdClass} max-w-md`}>
                          <MaintainDetailCell item={item} />
                        </td>

                        {/* USER */}
                        <td className={tdClass}>
                          <UserCell item={item} />
                        </td>

                        {/* PRICE */}
                        <td className={`${tdClass} text-right`}>
                          <div className="from-amber-500/12 to-rose-500/12 inline-flex items-center gap-1.5 rounded-xl border border-amber-500/25 bg-gradient-to-r via-orange-500/10 px-3 py-1.5">
                            <Wallet
                              className="h-3.5 w-3.5 shrink-0 text-orange-600 dark:text-amber-400"
                              aria-hidden="true"
                            />
                            <span className="text-sm font-extrabold tabular-nums text-orange-700 dark:text-amber-300">
                              {formatMoney(item.priceMaintain)}
                            </span>
                            <span className="text-[11px] font-semibold text-amber-900/80 dark:text-amber-200/80">
                              บาท
                            </span>
                          </div>
                        </td>

                        {/* ACTION */}
                        <td className={tdClass}>
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => onEdit(item)}
                              className="group/btn inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-amber-500/25 bg-gradient-to-r from-amber-500/10 to-orange-500/10 px-3 text-xs font-semibold text-amber-900 transition-all hover:border-amber-500/45 hover:from-amber-500/20 hover:to-orange-500/20 dark:border-amber-400/25 dark:text-amber-200"
                            >
                              <Pencil
                                className="h-3.5 w-3.5 transition-transform group-hover/btn:rotate-6"
                                aria-hidden="true"
                              />
                              แก้ไข
                            </button>

                            <button
                              type="button"
                              onClick={() => onDelete(item)}
                              title="ลบข้อมูลการซ่อมบำรุง"
                              aria-label="ลบข้อมูลการซ่อมบำรุง"
                              className="group/btn flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-500/25 bg-rose-500/10 text-rose-600 transition-all hover:border-rose-500/45 hover:bg-rose-500/20 dark:text-rose-400"
                            >
                              <Trash2
                                className="h-3.5 w-3.5 transition-transform group-hover/btn:scale-110"
                                aria-hidden="true"
                              />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </HorizontalScrollWrapper>
        </div>
      </div>

      {/* ================= TABLET / MOBILE CARDS ================= */}
      <div className="min-h-[340px] flex-1 xl:hidden">
        {isLoading ? (
          <MobileSkeletonCards count={Math.min(rowsPerPage, 4)} />
        ) : data.length === 0 ? (
          <EmptyStatePanel />
        ) : (
          <div className="grid gap-4 p-4 md:grid-cols-2 lg:p-5">
            {data.map((item, index) => {
              const rowNumber = (safeCurrentPage - 1) * rowsPerPage + index + 1;
              const carTitle = getCarDisplayName(item);

              return (
                <article
                  key={item.id}
                  className="border-border/80 bg-card shadow-xs group relative flex flex-col justify-between overflow-hidden rounded-2xl border transition-all hover:border-amber-500/40 hover:shadow-md"
                >
                  <div
                    aria-hidden="true"
                    className="h-1 w-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500"
                  />

                  <div className="space-y-3.5 p-4">
                    {/* TOP ROW */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500/15 to-orange-500/15 px-2.5 py-1 text-[11px] font-bold tabular-nums text-amber-800 ring-1 ring-inset ring-amber-500/25 dark:text-amber-300">
                        รายการ #{rowNumber}
                      </span>

                      <span className="inline-flex items-center gap-1 rounded-lg border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-amber-800 dark:text-amber-300">
                        <CalendarDays className="h-3 w-3" aria-hidden="true" />
                        {formatThaiDate(item.dateMaintain)}
                      </span>
                    </div>

                    {/* VEHICLE */}
                    <div className="border-border/60 bg-muted/20 flex items-center justify-between gap-2 rounded-xl border p-3">
                      <div className="min-w-0">
                        <p className="text-foreground truncate text-sm font-bold">
                          {carTitle}
                        </p>
                        {item.carCode && (
                          <p className="text-muted-foreground text-xs tabular-nums">
                            รหัสรถ: {item.carCode}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold tabular-nums text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                        {item.licensePlate || '-'}
                      </span>
                    </div>

                    {/* DETAIL */}
                    <div className="border-border/60 bg-muted/15 rounded-xl border p-3">
                      <p className="text-muted-foreground mb-1 text-[10px] font-semibold">
                        รายละเอียดการซ่อมบำรุง
                      </p>
                      <p className="text-foreground line-clamp-3 text-xs font-medium leading-relaxed">
                        {item.detailMaintain || 'ไม่ระบุรายละเอียดการซ่อมบำรุง'}
                      </p>
                    </div>

                    {/* OPERATOR & PRICE */}
                    <div className="flex items-center justify-between gap-2">
                      <UserCell item={item} />

                      <div className="from-amber-500/12 to-rose-500/12 shrink-0 rounded-xl border border-amber-500/25 bg-gradient-to-r via-orange-500/10 px-3 py-1.5 text-right">
                        <p className="text-muted-foreground text-[10px] font-medium">
                          ค่าใช้จ่าย
                        </p>
                        <p className="text-sm font-extrabold tabular-nums text-orange-700 dark:text-amber-300">
                          {formatMoney(item.priceMaintain)} บาท
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* FOOTER ACTION */}
                  <div className="border-border/70 bg-muted/25 flex items-center justify-end gap-2 border-t px-4 py-3">
                    <button
                      type="button"
                      onClick={() => onEdit(item)}
                      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-amber-500/25 bg-gradient-to-r from-amber-500/10 to-orange-500/10 px-3.5 text-xs font-semibold text-amber-900 transition hover:border-amber-500/45 dark:text-amber-200"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      แก้ไข
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(item)}
                      aria-label="ลบข้อมูลการซ่อมบำรุง"
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-500/25 bg-rose-500/10 text-rose-600 transition hover:bg-rose-500/20 dark:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* ================= SHARED PAGINATION FOOTER (5, 10, 50, 100) ================= */}
      <TablePagination
        currentPage={safeCurrentPage}
        totalPages={safeTotalPages}
        rowsPerPage={rowsPerPage}
        totalItems={totalItems}
        isLoading={isLoading}
        theme="amber"
        ariaLabel="การแบ่งหน้าตารางประวัติการซ่อมบำรุง"
        onPageChange={onPageChange}
        onRowsPerPageChange={onRowsPerPageChange}
      />
    </section>
  );
}

// ============================================================
// SUB CELLS
// ============================================================

function CarCell({ item }: { item: MaintainTableItem }) {
  const carTitle = getCarDisplayName(item);

  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500/15 to-rose-500/15 text-orange-700 ring-1 ring-inset ring-orange-500/25 dark:text-orange-300">
        <CarFront className="h-5 w-5" aria-hidden="true" />
      </div>

      <div className="min-w-0 flex-1 space-y-1.5">
        <p
          className="text-foreground truncate text-sm font-bold leading-snug"
          title={carTitle}
        >
          {carTitle}
        </p>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="shadow-2xs inline-flex items-center rounded-md border border-slate-300/90 bg-gradient-to-b from-white to-slate-100 px-2 py-0.5 text-[11px] font-bold tabular-nums text-slate-800 dark:border-slate-700 dark:from-slate-800 dark:to-slate-900 dark:text-slate-100">
            {item.licensePlate || '-'}
          </span>

          {item.carCode && (
            <span className="inline-flex items-center rounded-md bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-amber-800 ring-1 ring-inset ring-amber-500/25 dark:text-amber-300">
              {item.carCode}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function MaintainDetailCell({ item }: { item: MaintainTableItem }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500/15 to-orange-500/15 text-amber-700 ring-1 ring-inset ring-amber-500/25 dark:text-amber-300">
        <Wrench className="h-4 w-4" aria-hidden="true" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="mb-1.5 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/20 bg-gradient-to-r from-amber-500/10 to-orange-500/10 px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-amber-800 dark:border-amber-400/25 dark:text-amber-200">
            <CalendarDays
              className="h-3 w-3 text-amber-600 dark:text-amber-400"
              aria-hidden="true"
            />
            {formatThaiDate(item.dateMaintain)}
          </span>

          <span className="text-muted-foreground text-[10px] font-medium">
            วันที่ซ่อมบำรุง
          </span>
        </div>

        <p
          className="text-foreground/95 line-clamp-2 text-xs font-medium leading-relaxed sm:text-sm"
          title={item.detailMaintain || undefined}
        >
          {item.detailMaintain || 'ไม่ระบุรายละเอียดการซ่อมบำรุง'}
        </p>
      </div>
    </div>
  );
}

function UserCell({ item }: { item: MaintainTableItem }) {
  return (
    <div className="flex items-start gap-2.5">
      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500/15 to-yellow-500/15 text-amber-700 ring-1 ring-inset ring-amber-500/25 dark:text-amber-300">
        <UserRound className="h-4 w-4" aria-hidden="true" />
      </div>

      <div className="min-w-0">
        <p
          className="text-foreground truncate text-sm font-bold"
          title={item.userName || ''}
        >
          {item.userName || 'ไม่พบข้อมูล'}
        </p>

        <p className="text-muted-foreground mt-0.5 text-xs tabular-nums">
          รหัส: <span className="font-medium">{item.userCode || '-'}</span>
        </p>
      </div>
    </div>
  );
}

// ============================================================
// SKELETONS, EMPTY STATES & HELPERS
// ============================================================

function DesktopSkeletonRows({ rows }: { rows: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <tr key={i} className="animate-pulse">
          <td className={`${tdClass} text-center`}>
            <div className="bg-muted mx-auto h-7 w-7 rounded-lg" />
          </td>
          <td className={tdClass}>
            <div className="flex items-center gap-3">
              <div className="bg-muted h-10 w-10 rounded-xl" />
              <div className="space-y-2">
                <div className="bg-muted h-3.5 w-36 rounded" />
                <div className="bg-muted h-5 w-24 rounded-md" />
              </div>
            </div>
          </td>
          <td className={tdClass}>
            <div className="space-y-2">
              <div className="bg-muted h-5 w-28 rounded-lg" />
              <div className="bg-muted h-3.5 w-64 rounded" />
            </div>
          </td>
          <td className={tdClass}>
            <div className="flex items-center gap-2.5">
              <div className="bg-muted h-9 w-9 rounded-xl" />
              <div className="space-y-1.5">
                <div className="bg-muted h-3.5 w-28 rounded" />
                <div className="bg-muted h-3 w-16 rounded" />
              </div>
            </div>
          </td>
          <td className={tdClass}>
            <div className="bg-muted ml-auto h-8 w-28 rounded-xl" />
          </td>
          <td className={tdClass}>
            <div className="ml-auto flex gap-2">
              <div className="bg-muted h-9 w-16 rounded-xl" />
              <div className="bg-muted h-9 w-9 rounded-xl" />
            </div>
          </td>
        </tr>
      ))}
    </>
  );
}

function MobileSkeletonCards({ count }: { count: number }) {
  return (
    <div className="grid gap-4 p-4 md:grid-cols-2 lg:p-5">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="border-border animate-pulse space-y-3 rounded-2xl border p-4"
        >
          <div className="bg-muted h-5 w-1/3 rounded" />
          <div className="bg-muted/70 h-14 rounded-xl" />
          <div className="bg-muted/70 h-16 rounded-xl" />
          <div className="bg-muted ml-auto h-9 w-28 rounded-xl" />
        </div>
      ))}
    </div>
  );
}

function EmptyStatePanel() {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
      <div className="h-13 w-13 mb-3 flex items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/15 to-orange-500/15 text-orange-600 ring-1 ring-inset ring-amber-500/25 dark:text-amber-400">
        <SearchX className="h-6 w-6" aria-hidden="true" />
      </div>
      <p className="text-foreground text-sm font-semibold">
        ไม่พบข้อมูลการซ่อมบำรุง
      </p>
      <p className="text-muted-foreground mt-1 max-w-xs text-xs">
        ยังไม่มีรายการบันทึก
        หรือไม่พบข้อมูลที่ตรงกับคำค้นหาและช่วงวันที่ที่เลือก
      </p>
    </div>
  );
}

function EmptyTableRow() {
  return (
    <tr>
      <td colSpan={6}>
        <EmptyStatePanel />
      </td>
    </tr>
  );
}

function getCarDisplayName(item: MaintainTableItem): string {
  return (
    item.carName?.trim() ||
    [item.carBrand, item.carBrandSub].filter(Boolean).join(' ').trim() ||
    'ไม่ระบุข้อมูลรถ'
  );
}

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

function formatThaiDate(value: unknown): string {
  if (!value) {
    return '-';
  }

  const raw = String(value).trim();
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (!match) {
    return '-';
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const date = new Date(year, month - 1, day);

  if (Number.isNaN(date.getTime())) {
    return '-';
  }

  return new Intl.DateTimeFormat('th-TH', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

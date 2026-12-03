'use client';

import type { CarUsageItem } from '@/types/carUsageType';
import {
  formatBookingDate,
  formatDateTime,
  formatTime,
} from '@/utils/formatters';

import {
  Building2,
  CalendarDays,
  CarFront,
  CheckCircle2,
  Clock3,
  Gauge,
  MapPin,
  Pencil,
  Route,
  SearchX,
  Sparkles,
  UserRound,
} from 'lucide-react';

import TablePagination from '@/components/common/TablePagination';

type UsageTableItem = CarUsageItem & {
  carName?: string | null;
  carBrandName?: string | null;
};

type UsageTableProps = {
  data: UsageTableItem[];
  isLoading: boolean;

  currentPage: number;
  rowsPerPage: number;
  totalPages: number;
  totalItems: number;

  onPageChange: (page: number) => void;
  onRowsPerPageChange: (rows: number) => void;

  onCreateUsage?: (item: UsageTableItem) => void;
  onEdit?: (item: UsageTableItem) => void;
  onDelete?: (item: UsageTableItem) => void;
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

export default function UsageTable({
  data,
  isLoading,

  currentPage,
  rowsPerPage,
  totalPages,
  totalItems,

  onPageChange,
  onRowsPerPageChange,

  onCreateUsage,
  onEdit,
}: UsageTableProps) {
  const safeTotalPages = Math.max(1, totalPages);
  const safeCurrentPage = Math.min(Math.max(1, currentPage), safeTotalPages);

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
        className="h-1 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500"
      />

      {/* TABLE SECTION HEADER */}
      <div className="border-border/80 flex flex-wrap items-center justify-between gap-3 border-b bg-gradient-to-r from-emerald-500/[0.06] via-teal-500/[0.03] to-transparent px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 text-white shadow-md shadow-emerald-500/20 ring-1 ring-inset ring-white/25">
            <Route className="h-5 w-5" aria-hidden="true" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="bg-gradient-to-r from-slate-900 via-emerald-950 to-teal-900 bg-clip-text text-sm font-extrabold tracking-tight text-transparent sm:text-base dark:from-white dark:via-emerald-100 dark:to-teal-200">
                ตารางบันทึกการใช้งานยานพาหนะ
              </h2>

              <span className="shadow-2xs hidden items-center gap-1 rounded-full border border-emerald-500/25 bg-gradient-to-r from-emerald-500/15 to-teal-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700 sm:inline-flex dark:border-emerald-400/25 dark:text-emerald-300">
                <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                เลขไมล์ & เวลาเดินรถ
              </span>
            </div>

            <p className="text-muted-foreground text-xs">
              บันทึกข้อมูลเลขไมล์ไป-กลับ และเวลาปฏิบัติงานจริงของพนักงานขับรถ
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="border-border/70 bg-background/80 text-muted-foreground hidden rounded-xl border px-3 py-1.5 text-xs font-medium tabular-nums sm:inline-flex">
            หน้าละ{' '}
            <strong className="mx-1 text-teal-700 dark:text-teal-300">
              {rowsPerPage}
            </strong>{' '}
            รายการ
          </span>

          <div className="shadow-2xs inline-flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 px-3 py-1.5 text-xs font-semibold">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-muted-foreground">ทั้งหมด</span>
            <span className="tabular-nums text-emerald-700 dark:text-emerald-300">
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
          <table className="w-full min-w-[1360px] border-collapse">
            <thead className="sticky top-0 z-10 shadow-[0_1px_0_0_var(--border)]">
              <tr>
                <th className={`${thClass} w-14 text-center`}>#</th>
                <th className={`${thClass} min-w-48`}>พนักงานขับรถ</th>
                <th className={`${thClass} min-w-56`}>ข้อมูลยานพาหนะ</th>
                <th className={`${thClass} min-w-56`}>กำหนดการจอง</th>
                <th className={`${thClass} min-w-52`}>เวลาเดินทางจริง</th>
                <th className={`${thClass} min-w-52`}>บันทึกเลขไมล์</th>
                <th className={`${thClass} min-w-60`}>หน่วยงาน / สถานที่</th>
                <th className={`${thClass} min-w-36 text-right`}>จัดการ</th>
              </tr>
            </thead>

            <tbody className="divide-border/70 divide-y">
              {isLoading ? (
                <DesktopSkeletonRows rows={Math.min(rowsPerPage, 5)} />
              ) : data.length === 0 ? (
                <EmptyTableRow />
              ) : (
                data.map((item, index) => {
                  const rowIndex =
                    (safeCurrentPage - 1) * rowsPerPage + index + 1;
                  const kmGo = Number(item.kmGo ?? 0);
                  const kmBack = Number(item.kmBack ?? 0);
                  const totalKm =
                    kmGo > 0 && kmBack > 0 ? Math.max(0, kmBack - kmGo) : 0;

                  const carTitle =
                    item.carName?.trim() ||
                    [item.carBrand, item.carBrandSub]
                      .filter(Boolean)
                      .join(' ')
                      .trim() ||
                    'ไม่ระบุข้อมูลรถ';

                  return (
                    <tr
                      key={item.bookingId}
                      className="group transition-colors duration-150 hover:bg-gradient-to-r hover:from-emerald-500/[0.04] hover:via-teal-500/[0.02] hover:to-transparent"
                    >
                      {/* INDEX */}
                      <td className={`${tdClass} text-center`}>
                        <span className="border-border/60 bg-muted/60 text-muted-foreground inline-flex h-7 min-w-7 items-center justify-center rounded-lg border px-1.5 text-xs font-semibold tabular-nums transition-colors group-hover:border-emerald-500/30 group-hover:bg-emerald-500/10 group-hover:text-emerald-700 dark:group-hover:text-emerald-300">
                          {rowIndex}
                        </span>
                      </td>

                      {/* DRIVER */}
                      <td className={tdClass}>
                        <div className="flex items-start gap-2.5">
                          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500/15 to-cyan-500/15 text-teal-700 ring-1 ring-inset ring-teal-500/20 dark:text-teal-300">
                            <UserRound className="h-4 w-4" aria-hidden="true" />
                          </div>

                          <div className="min-w-0">
                            <p
                              className="text-foreground truncate text-sm font-bold"
                              title={item.driverName || ''}
                            >
                              {item.driverName || '-'}
                            </p>

                            <p className="text-muted-foreground mt-0.5 text-xs tabular-nums">
                              รหัส:{' '}
                              <span className="font-medium">
                                {item.driverCode || '-'}
                              </span>
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* CAR */}
                      <td className={tdClass}>
                        <div className="flex items-start gap-2.5">
                          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/15 to-teal-500/15 text-emerald-700 ring-1 ring-inset ring-emerald-500/20 dark:text-emerald-300">
                            <CarFront className="h-4 w-4" aria-hidden="true" />
                          </div>

                          <div className="min-w-0 space-y-1">
                            <p
                              className="text-foreground truncate text-sm font-bold leading-snug"
                              title={carTitle}
                            >
                              {carTitle}
                            </p>

                            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                              <span className="shadow-2xs inline-flex items-center rounded-md border border-slate-300/90 bg-gradient-to-b from-white to-slate-100 px-2 py-0.5 text-[11px] font-bold tabular-nums text-slate-800 dark:border-slate-700 dark:from-slate-800 dark:to-slate-900 dark:text-slate-100">
                                {item.licensePlate || '-'}
                              </span>

                              <span className="inline-flex items-center rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-emerald-700 ring-1 ring-inset ring-emerald-500/20 dark:text-emerald-300">
                                {item.carCode || '-'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* BOOKING SCHEDULE */}
                      <td className={tdClass}>
                        <BookingScheduleCard item={item} />
                      </td>

                      {/* ACTUAL TRAVEL TIME */}
                      <td className={tdClass}>
                        <ActualTravelTimeCard item={item} />
                      </td>

                      {/* MILEAGE / KM */}
                      <td className={tdClass}>
                        <MileageSummaryCard
                          kmGo={kmGo}
                          kmBack={kmBack}
                          totalKm={totalKm}
                        />
                      </td>

                      {/* DEPARTMENT & DESTINATION */}
                      <td className={tdClass}>
                        <div className="max-w-xs space-y-2">
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-teal-500/20 bg-gradient-to-r from-teal-500/10 to-cyan-500/10 px-2.5 py-1 text-xs font-semibold text-teal-800 dark:border-teal-400/25 dark:text-teal-200">
                            <Building2
                              className="h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400"
                              aria-hidden="true"
                            />
                            <span className="line-clamp-1">
                              {item.departmentName || 'ไม่ระบุหน่วยงาน'}
                            </span>
                          </span>

                          <div className="flex items-start gap-1.5">
                            <MapPin
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500"
                              aria-hidden="true"
                            />
                            <p
                              className="text-foreground/90 line-clamp-2 text-xs font-medium leading-relaxed"
                              title={item.destination || ''}
                            >
                              {item.destination || '-'}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* ACTION */}
                      <td className={tdClass}>
                        <div className="flex justify-end">
                          <UsageActionCell
                            item={item}
                            onCreateUsage={onCreateUsage}
                            onEdit={onEdit}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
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
              const rowIndex = (safeCurrentPage - 1) * rowsPerPage + index + 1;
              const kmGo = Number(item.kmGo ?? 0);
              const kmBack = Number(item.kmBack ?? 0);
              const totalKm =
                kmGo > 0 && kmBack > 0 ? Math.max(0, kmBack - kmGo) : 0;

              const carTitle =
                item.carName?.trim() ||
                [item.carBrand, item.carBrandSub]
                  .filter(Boolean)
                  .join(' ')
                  .trim() ||
                'ไม่ระบุข้อมูลรถ';

              return (
                <article
                  key={item.bookingId}
                  className="border-border/80 bg-card shadow-xs group relative flex flex-col justify-between overflow-hidden rounded-2xl border transition-all hover:border-emerald-500/35 hover:shadow-md"
                >
                  <div
                    aria-hidden="true"
                    className="h-1 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500"
                  />

                  <div className="space-y-3.5 p-4">
                    {/* TOP ROW */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-500/15 to-teal-500/15 px-2.5 py-1 text-[11px] font-bold tabular-nums text-emerald-700 ring-1 ring-inset ring-emerald-500/25 dark:text-emerald-300">
                        รายการ #{rowIndex}
                      </span>

                      <span className="text-muted-foreground text-xs font-medium">
                        คนขับ:{' '}
                        <strong className="text-foreground">
                          {item.driverName || '-'}
                        </strong>
                      </span>
                    </div>

                    {/* VEHICLE */}
                    <div className="border-border/60 bg-muted/20 flex items-center justify-between gap-2 rounded-xl border p-3">
                      <div className="min-w-0">
                        <p className="text-foreground truncate text-sm font-bold">
                          {carTitle}
                        </p>
                        <p className="text-muted-foreground text-xs">
                          {item.departmentName || 'ไม่ระบุหน่วยงาน'}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold tabular-nums text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                        {item.licensePlate || '-'}
                      </span>
                    </div>

                    {/* MILEAGE */}
                    <MileageSummaryCard
                      kmGo={kmGo}
                      kmBack={kmBack}
                      totalKm={totalKm}
                    />

                    {/* DATES */}
                    <div className="grid gap-3 sm:grid-cols-2">
                      <BookingScheduleCard item={item} />
                      <ActualTravelTimeCard item={item} />
                    </div>
                  </div>

                  {/* FOOTER ACTION */}
                  <div className="border-border/70 bg-muted/25 flex items-center justify-between gap-3 border-t px-4 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-muted-foreground truncate text-xs">
                        <MapPin className="mr-1 inline h-3.5 w-3.5 text-rose-500" />
                        {item.destination || '-'}
                      </p>
                    </div>

                    <UsageActionCell
                      item={item}
                      onCreateUsage={onCreateUsage}
                      onEdit={onEdit}
                    />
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
        theme="emerald"
        ariaLabel="การแบ่งหน้าตารางการใช้งานรถ"
        onPageChange={onPageChange}
        onRowsPerPageChange={onRowsPerPageChange}
      />
    </section>
  );
}

// ============================================================
// SUB COMPONENTS
// ============================================================

function BookingScheduleCard({ item }: { item: CarUsageItem }) {
  const startDate = formatBookingDate(item.startDate);
  const startTime = formatTime(item.startTime);
  const endDate = formatBookingDate(item.endDate);
  const endTime = formatTime(item.endTime);

  const isSameDate = startDate === endDate;

  return (
    <div className="border-border/70 bg-muted/20 rounded-xl border p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-muted-foreground inline-flex items-center gap-1 text-[10px] font-semibold">
          <CalendarDays
            className="h-3 w-3 text-emerald-600 dark:text-emerald-400"
            aria-hidden="true"
          />
          กำหนดการขอใช้รถ
        </span>

        <span
          className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
            isSameDate
              ? 'bg-teal-500/10 text-teal-700 dark:text-teal-300'
              : 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
          }`}
        >
          {isSameDate ? 'ไป-กลับวันเดียว' : 'ต่อเนื่องหลายวัน'}
        </span>
      </div>

      <div className="relative space-y-2 pl-4">
        <span
          aria-hidden="true"
          className="absolute bottom-2 left-[5px] top-2 w-0.5 rounded-full bg-gradient-to-b from-emerald-500 via-teal-400 to-slate-300 dark:to-slate-700"
        />

        {/* START */}
        <div className="relative">
          <span
            aria-hidden="true"
            className="ring-3 absolute -left-4 top-1.5 h-2 w-2 rounded-full bg-emerald-500 ring-emerald-500/20"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-foreground text-xs font-bold">
              {startDate}
            </span>
            <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
              {startTime} น.
            </span>
          </div>
        </div>

        {/* END */}
        <div className="relative">
          <span
            aria-hidden="true"
            className="bg-background absolute -left-4 top-1.5 h-2 w-2 rounded-full border-2 border-teal-500"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-foreground/90 text-xs font-semibold">
              {endDate}
            </span>
            <span className="bg-muted text-muted-foreground rounded px-1.5 py-0.5 text-[10px] font-semibold tabular-nums">
              {endTime} น.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ActualTravelTimeCard({ item }: { item: CarUsageItem }) {
  const go = item.hasUsage && item.dateGo ? formatDateTime(item.dateGo) : null;
  const back =
    item.hasUsage && item.dateBack ? formatDateTime(item.dateBack) : null;

  return (
    <div className="border-border/70 bg-card overflow-hidden rounded-xl border">
      {/* ออกเดินทางจริง */}
      <div className="bg-gradient-to-r from-emerald-500/[0.06] to-transparent px-3 py-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
            <Clock3 className="h-3 w-3" aria-hidden="true" />
            ออกเดินทางจริง
          </span>
          <span className="text-muted-foreground text-[10px] font-semibold tabular-nums">
            {go ? `${go.time} น.` : '-'}
          </span>
        </div>
        <p className="text-foreground mt-0.5 text-xs font-bold">
          {go?.date ?? 'ยังไม่บันทึก'}
        </p>
      </div>

      {/* กลับถึงโรงพยาบาลจริง */}
      <div className="border-border/70 border-t bg-gradient-to-r from-teal-500/[0.06] to-transparent px-3 py-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-teal-700 dark:text-teal-300">
            <Clock3 className="h-3 w-3" aria-hidden="true" />
            กลับถึงจริง
          </span>
          <span className="text-muted-foreground text-[10px] font-semibold tabular-nums">
            {back ? `${back.time} น.` : '-'}
          </span>
        </div>
        <p className="text-foreground mt-0.5 text-xs font-bold">
          {back?.date ?? 'ยังไม่บันทึก'}
        </p>
      </div>
    </div>
  );
}

function MileageSummaryCard({
  kmGo,
  kmBack,
  totalKm,
}: {
  kmGo: number;
  kmBack: number;
  totalKm: number;
}) {
  return (
    <div className="border-border/70 bg-muted/20 overflow-hidden rounded-xl border">
      {/* ไมล์เริ่ม */}
      <div className="flex items-center justify-between gap-3 px-3 py-1.5">
        <div className="text-muted-foreground flex items-center gap-1.5 text-xs">
          <Gauge
            className="h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400"
            aria-hidden="true"
          />
          <span>ไมล์เริ่ม</span>
        </div>
        <span className="text-foreground text-xs font-semibold tabular-nums">
          {kmGo > 0 ? `${formatNumber(kmGo)} กม.` : '-'}
        </span>
      </div>

      {/* ไมล์กลับ */}
      <div className="border-border/60 flex items-center justify-between gap-3 border-t px-3 py-1.5">
        <div className="text-muted-foreground flex items-center gap-1.5 text-xs">
          <Gauge
            className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
            aria-hidden="true"
          />
          <span>ไมล์กลับ</span>
        </div>
        <span className="text-foreground text-xs font-semibold tabular-nums">
          {kmBack > 0 ? `${formatNumber(kmBack)} กม.` : '-'}
        </span>
      </div>

      {/* ระยะทางรวม */}
      <div className="from-emerald-500/12 to-cyan-500/12 flex items-center justify-between gap-3 border-t border-emerald-500/20 bg-gradient-to-r via-teal-500/10 px-3 py-2">
        <span className="text-xs font-bold text-emerald-800 dark:text-emerald-200">
          ระยะทางรวม
        </span>
        <span className="text-xs font-extrabold tabular-nums text-emerald-700 dark:text-emerald-300">
          {totalKm > 0 ? `${formatNumber(totalKm)} กม.` : '0 กม.'}
        </span>
      </div>
    </div>
  );
}

function UsageActionCell({
  item,
  onCreateUsage,
  onEdit,
}: {
  item: UsageTableItem;
  onCreateUsage?: (item: UsageTableItem) => void;
  onEdit?: (item: UsageTableItem) => void;
}) {
  if (!item.hasUsage) {
    return (
      <div className="flex flex-col items-end gap-1.5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-700 ring-1 ring-inset ring-amber-500/20 dark:text-amber-300">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          รอลงข้อมูล
        </span>

        <button
          type="button"
          onClick={() => onCreateUsage?.(item)}
          className="group/btn inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 px-3.5 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition-all hover:-translate-y-0.5 hover:from-emerald-700 hover:via-teal-700 hover:to-cyan-700 hover:shadow-md hover:shadow-emerald-600/25 active:translate-y-0"
        >
          <Pencil
            className="h-3.5 w-3.5 transition-transform group-hover/btn:rotate-6"
            aria-hidden="true"
          />
          ลงรายละเอียด
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1.5">
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-500/20 dark:text-emerald-300">
        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
        บันทึกแล้ว
      </span>

      <button
        type="button"
        onClick={() => onEdit?.(item)}
        className="group/btn inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-teal-500/25 bg-gradient-to-r from-teal-500/10 to-cyan-500/10 px-3.5 text-xs font-semibold text-teal-800 transition-all hover:border-teal-500/45 hover:from-teal-500/20 hover:to-cyan-500/20 dark:border-teal-400/25 dark:text-teal-200"
      >
        <Pencil
          className="h-3.5 w-3.5 transition-transform group-hover/btn:rotate-6"
          aria-hidden="true"
        />
        แก้ไขข้อมูล
      </button>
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
            <div className="flex items-center gap-2.5">
              <div className="bg-muted h-9 w-9 rounded-xl" />
              <div className="space-y-1.5">
                <div className="bg-muted h-3.5 w-28 rounded" />
                <div className="bg-muted h-3 w-16 rounded" />
              </div>
            </div>
          </td>
          <td className={tdClass}>
            <div className="space-y-2">
              <div className="bg-muted h-3.5 w-32 rounded" />
              <div className="bg-muted h-5 w-24 rounded-md" />
            </div>
          </td>
          <td className={tdClass}>
            <div className="bg-muted/70 h-20 w-full rounded-xl" />
          </td>
          <td className={tdClass}>
            <div className="bg-muted/70 h-20 w-full rounded-xl" />
          </td>
          <td className={tdClass}>
            <div className="bg-muted/70 h-20 w-full rounded-xl" />
          </td>
          <td className={tdClass}>
            <div className="space-y-2">
              <div className="bg-muted h-6 w-32 rounded-lg" />
              <div className="bg-muted h-3.5 w-44 rounded" />
            </div>
          </td>
          <td className={tdClass}>
            <div className="bg-muted ml-auto h-9 w-28 rounded-xl" />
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
          <div className="bg-muted/70 h-20 rounded-xl" />
          <div className="bg-muted h-9 rounded-xl" />
        </div>
      ))}
    </div>
  );
}

function EmptyStatePanel() {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
      <div className="h-13 w-13 mb-3 flex items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/15 to-teal-500/15 text-emerald-600 ring-1 ring-inset ring-emerald-500/20 dark:text-emerald-400">
        <SearchX className="h-6 w-6" aria-hidden="true" />
      </div>
      <p className="text-foreground text-sm font-semibold">
        ไม่พบข้อมูลการใช้งานรถยนต์
      </p>
      <p className="text-muted-foreground mt-1 max-w-xs text-xs">
        ไม่มีบันทึกการเดินรถที่ตรงกับเงื่อนไขการค้นหา
        ลองปรับเปลี่ยนช่วงวันที่หรือคำค้นหาใหม่อีกครั้ง
      </p>
    </div>
  );
}

function EmptyTableRow() {
  return (
    <tr>
      <td colSpan={8}>
        <EmptyStatePanel />
      </td>
    </tr>
  );
}

function formatNumber(value?: number | null) {
  if (value == null) return '-';

  return new Intl.NumberFormat('th-TH', {
    maximumFractionDigits: 1,
  }).format(value);
}

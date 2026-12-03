'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  CalendarDays,
  CarFront,
  ChevronRight,
  Eye,
  MapPin,
  Phone,
  PhoneCall,
  SearchX,
  Sparkles,
  UserRound,
  UsersRound,
} from 'lucide-react';

import CarImageCell from './CarImageCell';
import DriverSelect from './DriverSelect';
import BookingStatusSelect from './BookingStatusSelect';

import type { CarBookingItem } from '@/types/bookingCarType';
import type { BookingStatus } from '@/types/carBookingType';

import { formatThaiDate, formatTime, normalizeDate } from '@/utils/formatters';
import { formatPhone } from '@/utils/formatPhone';
import TablePagination from '@/components/common/TablePagination';

type BookingTableItem = CarBookingItem & {
  departmentName?: string | null;
  departmentPhone?: string | null;
  driverName?: string | null;
  driverPhone?: string | null;
  carName?: string | null;
  carBrandName?: string | null;
};

interface CarBookingTableProps {
  data: BookingTableItem[];
  isLoading: boolean;
  currentPage?: number;
  rowsPerPage?: number;
  totalItems?: number;
  onPageChange?: (page: number) => void;
  onRowsPerPageChange?: (rows: number) => void;
  onDriverChange: (bookingId: number, userCode: string) => Promise<void>;
  onStatusChange: (bookingId: number, status: BookingStatus) => Promise<void>;
}

interface BookingItemProps {
  item: BookingTableItem;
  index: number;
  detailHref: string;
  onDriverChange: (userCode: string) => Promise<void>;
  onStatusChange: (status: BookingStatus) => Promise<void>;
}

const thClass =
  'border-b border-border/80 bg-gradient-to-b from-muted/90 to-muted/60 px-3.5 py-3.5 text-left text-xs font-semibold tracking-wide text-muted-foreground backdrop-blur-md';

const tdClass = 'px-3.5 py-4 align-top';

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

export default function CarBookingTable({
  data,
  isLoading,
  currentPage = 1,
  rowsPerPage = 10,
  totalItems,
  onPageChange,
  onRowsPerPageChange,
  onDriverChange,
  onStatusChange,
}: CarBookingTableProps) {
  const [internalPage, setInternalPage] = useState<number>(currentPage);
  const [internalRowsPerPage, setInternalRowsPerPage] =
    useState<number>(rowsPerPage);

  useEffect(() => {
    setInternalPage(currentPage);
  }, [currentPage]);

  useEffect(() => {
    setInternalRowsPerPage(rowsPerPage);
  }, [rowsPerPage]);

  const activePage = onPageChange ? currentPage : internalPage;
  const activeRowsPerPage = onRowsPerPageChange
    ? rowsPerPage
    : internalRowsPerPage;

  // รองรับทั้ง Server-side pagination (ส่ง totalItems มา) และ Client-side pagination (ส่ง data ทั้งหมดมา)
  const isServerPaginated =
    typeof totalItems === 'number' && totalItems > data.length;

  const resolvedTotalItems = isServerPaginated ? totalItems : data.length;
  const totalPages = Math.max(
    1,
    Math.ceil(resolvedTotalItems / activeRowsPerPage),
  );
  const safePage = Math.min(Math.max(1, activePage), totalPages);

  const paginatedData = useMemo(() => {
    if (isServerPaginated) return data;
    const startIndex = (safePage - 1) * activeRowsPerPage;
    return data.slice(startIndex, startIndex + activeRowsPerPage);
  }, [data, isServerPaginated, safePage, activeRowsPerPage]);

  const desktopScrollHeightClass = getTableScrollHeightClass(
    activeRowsPerPage,
    paginatedData.length,
    isLoading,
  );

  const handlePageChange = (newPage: number) => {
    const clampedPage = Math.min(Math.max(1, newPage), totalPages);
    if (clampedPage === safePage) return;

    if (onPageChange) {
      onPageChange(clampedPage);
    } else {
      setInternalPage(clampedPage);
    }
  };

  const handleRowsPerPageChange = (newRows: number) => {
    if (onRowsPerPageChange) {
      onRowsPerPageChange(newRows);
      onPageChange?.(1);
    } else {
      setInternalRowsPerPage(newRows);
      setInternalPage(1);
    }
  };

  const getItemProps = (
    item: BookingTableItem,
    index: number,
  ): BookingItemProps => ({
    item,
    index: (safePage - 1) * activeRowsPerPage + index + 1,
    detailHref: `/booking-cars/${item.bookingId}`,
    onDriverChange: (userCode: string) =>
      onDriverChange(item.bookingId, userCode),
    onStatusChange: (status: BookingStatus) =>
      onStatusChange(item.bookingId, status),
  });

  return (
    <section className="border-border/80 bg-card relative flex min-w-0 flex-col overflow-hidden rounded-2xl border shadow-sm transition-all duration-300">
      {/* TOP GRADIENT ACCENT LINE */}
      <div
        aria-hidden="true"
        className="h-1 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500"
      />

      {/* TABLE HEADER */}
      <div className="border-border/80 flex flex-wrap items-center justify-between gap-3 border-b bg-gradient-to-r from-emerald-500/[0.06] via-teal-500/[0.03] to-transparent px-4 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-4">
          {/* ICON BOX WITH LAYERED GRADIENT & GLOW */}
          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 text-white shadow-lg shadow-emerald-500/25 ring-1 ring-inset ring-white/30">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-t from-black/15 via-transparent to-white/25"
            />
            <CarFront
              className="drop-shadow-2xs relative h-5 w-5"
              aria-hidden="true"
            />
          </div>

          {/* TITLE, BADGE & SUBTITLE */}
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="bg-gradient-to-r from-slate-900 via-emerald-950 to-teal-900 bg-clip-text text-base font-extrabold tracking-tight text-transparent sm:text-lg dark:from-white dark:via-emerald-100 dark:to-teal-200">
                รายการจองยานพาหนะ
              </h2>

              <span className="shadow-2xs hidden items-center gap-1 rounded-full border border-emerald-500/25 bg-gradient-to-r from-emerald-500/15 via-teal-500/15 to-cyan-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 sm:inline-flex dark:border-emerald-400/25 dark:text-emerald-300">
                <Sparkles
                  className="h-3 w-3 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                จัดการจัดรถ
              </span>
            </div>

            <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500/70"
              />
              <span className="truncate">
                ตรวจสอบรายละเอียดการขอใช้รถ มอบหมายพนักงานขับรถ และอัปเดตสถานะ
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="border-border/70 bg-background/80 text-muted-foreground hidden rounded-xl border px-3 py-1.5 text-xs font-medium tabular-nums sm:inline-flex">
            หน้าละ{' '}
            <strong className="mx-1 text-teal-700 dark:text-teal-300">
              {activeRowsPerPage}
            </strong>{' '}
            รายการ
          </span>

          <div className="shadow-2xs inline-flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 px-3.5 py-1.5 text-xs font-semibold">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span className="text-muted-foreground">ทั้งหมด</span>
            <span className="tabular-nums text-emerald-700 dark:text-emerald-300">
              {isLoading ? '...' : resolvedTotalItems}
            </span>
            <span className="text-muted-foreground">รายการ</span>
          </div>
        </div>
      </div>

      {/* DESKTOP TABLE (AUTO-FIT HEIGHT BY PAGINATION) */}
      <div className="hidden flex-1 xl:block">
        <div
          className={`w-full overflow-x-auto overflow-y-auto overscroll-contain transition-all duration-300 ${desktopScrollHeightClass}`}
        >
          <table className="w-full min-w-[1180px] table-fixed border-collapse">
            <colgroup>
              <col style={{ width: '4.5%' }} />
              <col style={{ width: '20.5%' }} />
              <col style={{ width: '17%' }} />
              <col style={{ width: '13.5%' }} />
              <col style={{ width: '14.5%' }} />
              <col style={{ width: '17%' }} />
              <col style={{ width: '8.5%' }} />
              <col style={{ width: '4.5%' }} />
            </colgroup>

            <thead className="sticky top-0 z-10 shadow-[0_1px_0_0_var(--border)]">
              <tr>
                <th className={`${thClass} text-center`}>#</th>
                <th className={thClass}>ยานพาหนะ</th>
                <th className={thClass}>ผู้ขอใช้รถ / หน่วยงาน</th>
                <th className={thClass}>วันเวลาเดินทาง</th>
                <th className={thClass}>ภารกิจ / สถานที่</th>
                <th className={thClass}>พนักงานขับรถ</th>
                <th className={`${thClass} text-center`}>สถานะ</th>
                <th className={`${thClass} text-center`}>ดูข้อมูล</th>
              </tr>
            </thead>

            <tbody className="divide-border/70 divide-y">
              {isLoading ? (
                <DesktopSkeletonRows rows={Math.min(activeRowsPerPage, 5)} />
              ) : paginatedData.length === 0 ? (
                <EmptyTableRow />
              ) : (
                paginatedData.map((item, index) => (
                  <DesktopRow
                    key={item.bookingId}
                    {...getItemProps(item, index)}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* TABLET / MOBILE CARDS */}
      <div className="min-h-[340px] flex-1 xl:hidden">
        {isLoading ? (
          <MobileSkeletonCards count={Math.min(activeRowsPerPage, 4)} />
        ) : paginatedData.length === 0 ? (
          <EmptyStatePanel />
        ) : (
          <div className="grid gap-4 p-4 md:grid-cols-2 lg:p-5">
            {paginatedData.map((item, index) => (
              <MobileCard key={item.bookingId} {...getItemProps(item, index)} />
            ))}
          </div>
        )}
      </div>

      {/* PAGINATION FOOTER */}

      <TablePagination
        currentPage={safePage}
        totalPages={totalPages}
        rowsPerPage={activeRowsPerPage}
        totalItems={resolvedTotalItems}
        isLoading={isLoading}
        theme="emerald"
        ariaLabel="การแบ่งหน้าตารางรายการจองรถ"
        onPageChange={handlePageChange}
        onRowsPerPageChange={handleRowsPerPageChange}
      />
    </section>
  );
}

// ============================================================
// PAGINATION COMPONENT (5, 10, 50, 100)
// ============================================================

// ============================================================
// DESKTOP ROW
// ============================================================

function DesktopRow({
  item,
  index,
  detailHref,
  onDriverChange,
  onStatusChange,
}: BookingItemProps) {
  return (
    <tr className="group transition-all duration-150 hover:bg-gradient-to-r hover:from-emerald-500/[0.04] hover:via-teal-500/[0.02] hover:to-transparent">
      <td className={`${tdClass} text-center`}>
        <span className="border-border/60 bg-muted/60 text-muted-foreground inline-flex h-7 min-w-7 items-center justify-center rounded-lg border px-1.5 text-xs font-semibold tabular-nums transition-all group-hover:border-emerald-500/30 group-hover:bg-emerald-500/10 group-hover:text-emerald-700 dark:group-hover:text-emerald-300">
          {index}
        </span>
      </td>

      <td className={tdClass}>
        <CarInfo item={item} />
      </td>

      <td className={tdClass}>
        <BookerInfo item={item} />
      </td>

      <td className={tdClass}>
        <DateInfo item={item} />
      </td>

      <td className={tdClass}>
        <TravelInfo item={item} />
      </td>

      <td className={tdClass}>
        <DriverInfo item={item} onDriverChange={onDriverChange} />
      </td>

      <td className={tdClass}>
        <div className="flex justify-center">
          <BookingStatusSelect value={item.status} onChange={onStatusChange} />
        </div>
      </td>

      <td className={tdClass}>
        <Link
          href={detailHref}
          aria-label={`ดูรายละเอียดการจอง ${item.bookingId}`}
          title="ดูรายละเอียดการจอง"
          className="border-border bg-background text-muted-foreground shadow-2xs mx-auto flex h-9 w-9 items-center justify-center rounded-xl border transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/40 hover:bg-gradient-to-br hover:from-emerald-500 hover:to-teal-600 hover:text-white hover:shadow-md hover:shadow-emerald-500/20 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
        >
          <Eye className="h-4 w-4" aria-hidden="true" />
        </Link>
      </td>
    </tr>
  );
}

// ============================================================
// MOBILE CARD
// ============================================================

function MobileCard({
  item,
  index,
  detailHref,
  onDriverChange,
  onStatusChange,
}: BookingItemProps) {
  return (
    <article className="border-border/80 bg-card shadow-xs group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/35 hover:shadow-md hover:shadow-emerald-500/5">
      {/* TOP GRADIENT ACCENT BAR */}
      <div
        aria-hidden="true"
        className="h-1 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 opacity-85 transition-opacity group-hover:opacity-100"
      />

      <div>
        {/* CARD TOP: GRADIENT HEADER & VEHICLE SUMMARY */}
        <div className="border-border/70 border-b bg-gradient-to-br from-emerald-500/[0.07] via-teal-500/[0.03] to-transparent p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-500/15 via-teal-500/15 to-cyan-500/15 px-2.5 py-1 text-[11px] font-bold tabular-nums text-emerald-700 ring-1 ring-inset ring-emerald-500/25 dark:text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              รายการ #{index}
            </span>

            <span className="border-border/70 bg-background/80 text-muted-foreground backdrop-blur-xs rounded-md border px-2 py-0.5 text-[10px] font-medium tabular-nums">
              ใบจอง #{item.bookingId}
            </span>
          </div>

          <CarInfo item={item} />
        </div>

        {/* CARD BODY */}
        <div className="space-y-3.5 p-4">
          {/* BOOKER & DEPARTMENT BOX */}
          <div className="border-border/60 bg-muted/20 rounded-xl border p-3">
            <InfoSection title="ผู้ขอใช้รถ / หน่วยงาน">
              <BookerInfo item={item} />
            </InfoSection>
          </div>

          {/* DATE & TRAVEL GRID */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="border-border/60 rounded-xl border bg-gradient-to-b from-emerald-500/[0.03] to-transparent p-3">
              <InfoSection title="วันเวลาเดินทาง">
                <DateInfo item={item} />
              </InfoSection>
            </div>

            <div className="border-border/60 rounded-xl border bg-gradient-to-b from-teal-500/[0.03] to-transparent p-3">
              <InfoSection title="ภารกิจ / สถานที่">
                <TravelInfo item={item} />
              </InfoSection>
            </div>
          </div>

          {/* DRIVER SELECTOR */}
          <div className="border-border/60 border-t pt-3">
            <InfoSection title="พนักงานขับรถ">
              <DriverInfo item={item} onDriverChange={onDriverChange} />
            </InfoSection>
          </div>
        </div>
      </div>

      {/* CARD FOOTER */}
      <div className="border-border/70 from-muted/30 via-muted/20 flex flex-wrap items-center justify-between gap-2.5 border-t bg-gradient-to-r to-emerald-500/[0.04] px-4 py-3">
        <BookingStatusSelect value={item.status} onChange={onStatusChange} />

        <Link
          href={detailHref}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 px-3.5 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition-all duration-200 hover:from-emerald-700 hover:via-teal-700 hover:to-cyan-700 hover:shadow-md hover:shadow-emerald-600/25 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
        >
          ดูรายละเอียด
          <ChevronRight
            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>
    </article>
  );
}

function InfoSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="min-w-0">
      <p className="text-muted-foreground mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-wide">
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-teal-500/70"
        />
        {title}
      </p>
      {children}
    </section>
  );
}

// ============================================================
// CAR INFO (ใช้ car_brand จากตาราง cars)
// ============================================================

function CarInfo({ item }: { item: BookingTableItem }) {
  const mainImage = getMainCarImage(item.carImage) ?? '';

  const carTitle =
    item.carName?.trim() || item.carBrand?.trim() || 'ไม่ระบุชื่อรถ';

  const brandSubtitle =
    item.carBrandName?.trim() ||
    (item.carName?.trim() ? item.carBrand?.trim() : '') ||
    '';

  const carCode = item.carCode?.trim() || '-';
  const licensePlate = item.licensePlate?.trim() || '-';
  const typeName = item.typeName?.trim() || 'ไม่ระบุประเภท';

  const metaLine = brandSubtitle ? `${brandSubtitle} • ${typeName}` : typeName;

  return (
    <div className="flex w-full min-w-0 items-start gap-3">
      {/* CAR THUMBNAIL */}
      <div className="border-border bg-muted/20 shadow-2xs relative h-[80px] w-[112px] shrink-0 overflow-hidden rounded-xl border transition-all duration-200 group-hover:border-emerald-500/40 group-hover:shadow-sm">
        <CarImageCell
          alt={carTitle}
          src={mainImage}
          fillParent
          className="rounded-none border-0 shadow-none ring-0"
        />
      </div>

      {/* CAR METADATA */}
      <div className="min-w-0 flex-1 space-y-1">
        <p
          className="text-foreground truncate text-[13px] font-bold leading-tight"
          title={carTitle}
        >
          {carTitle}
        </p>

        <p
          className="text-muted-foreground truncate text-[11px]"
          title={metaLine}
        >
          {metaLine}
        </p>

        {/* LICENSE PLATE & CODE BADGES */}
        <div className="flex min-w-0 flex-wrap items-center gap-1.5 pt-0.5">
          <span
            className="shadow-2xs inline-flex max-w-full items-center rounded-md border border-slate-300/90 bg-gradient-to-b from-white to-slate-100 px-2 py-0.5 text-[11px] font-bold tabular-nums text-slate-800 dark:border-slate-700 dark:from-slate-800 dark:to-slate-900 dark:text-slate-100"
            title={`ทะเบียน ${licensePlate}`}
          >
            <span className="truncate">{licensePlate}</span>
          </span>

          <span className="inline-flex max-w-full items-center rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-emerald-700 ring-1 ring-inset ring-emerald-500/20 dark:text-emerald-300">
            <span className="truncate">{carCode}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// BOOKER INFO
// ============================================================

function BookerInfo({ item }: { item: BookingTableItem }) {
  const department = item.departmentName?.trim() || 'ไม่ระบุแผนก';
  const telDep = item.telDep?.trim() || item.departmentPhone?.trim() || '-';

  return (
    <div className="flex min-w-0 items-start gap-2.5">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500/15 to-cyan-500/15 text-teal-700 ring-1 ring-inset ring-teal-500/20 dark:text-teal-300">
        <UserRound className="h-4 w-4" aria-hidden="true" />
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <p
          className="text-foreground truncate text-[12px] font-semibold"
          title={item.bookingName || ''}
        >
          {item.bookingName || '-'}
        </p>

        <p className="text-muted-foreground text-[11px] tabular-nums">
          รหัส: <span className="font-medium">{item.userCode || '-'}</span>
        </p>

        <div className="flex items-start gap-1.5 pt-0.5">
          <Building2
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600/80 dark:text-teal-400/80"
            aria-hidden="true"
          />
          <span
            className="text-foreground/90 line-clamp-2 text-[11px] font-medium leading-snug"
            title={department}
          >
            {department}
          </span>
        </div>

        <div className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5 text-[10px] tabular-nums">
          <span className="shadow-2xs inline-flex items-center gap-1 rounded-md border border-teal-500/20 bg-gradient-to-r from-teal-500/10 to-cyan-500/10 px-2 py-0.5 font-semibold text-teal-700 dark:border-teal-400/25 dark:text-teal-300">
            <PhoneCall
              className="h-2.5 w-2.5 shrink-0 text-teal-600 dark:text-teal-400"
              aria-hidden="true"
            />
            ภายใน {telDep}
          </span>

          {item.phone && (
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-1.5 py-0.5 font-semibold text-emerald-700 dark:text-emerald-300">
              <Phone className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
              {formatPhone(item.phone)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// DATE INFO (WITH GRADIENT TIMELINE CONNECTOR)
// ============================================================

function DateInfo({ item }: { item: BookingTableItem }) {
  const isMultipleDays =
    normalizeDate(item.startDate) !== normalizeDate(item.endDate);

  return (
    <div className="space-y-2">
      <div className="relative space-y-2.5 pl-4">
        {/* Vertical Gradient Timeline Line */}
        <span
          aria-hidden="true"
          className="absolute bottom-2 left-[5px] top-2 w-0.5 rounded-full bg-gradient-to-b from-emerald-500 via-teal-400 to-slate-300 dark:to-slate-700"
        />

        {/* Start Date/Time */}
        <div className="relative">
          <span
            aria-hidden="true"
            className="ring-3 absolute -left-4 top-1.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-emerald-500/20"
          />
          <p className="text-foreground text-[12px] font-semibold leading-tight">
            {formatThaiDate(item.startDate)}
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium tabular-nums text-emerald-700 dark:text-emerald-400">
            <CalendarDays className="h-3 w-3 shrink-0" aria-hidden="true" />
            เริ่ม {formatTime(item.startTime)} น.
          </p>
        </div>

        {/* End Date/Time */}
        <div className="relative">
          <span
            aria-hidden="true"
            className="bg-background absolute -left-4 top-1.5 h-2.5 w-2.5 rounded-full border-2 border-teal-500"
          />
          <p className="text-foreground/90 text-[12px] font-medium leading-tight">
            {formatThaiDate(item.endDate)}
          </p>
          <p className="text-muted-foreground mt-0.5 text-[11px] tabular-nums">
            สิ้นสุด {formatTime(item.endTime)} น.
          </p>
        </div>
      </div>

      {isMultipleDays && (
        <span className="inline-flex items-center rounded-md bg-gradient-to-r from-amber-500/15 to-orange-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-700 ring-1 ring-inset ring-amber-500/25 dark:text-amber-300">
          เดินทางหลายวัน
        </span>
      )}
    </div>
  );
}

// ============================================================
// TRAVEL INFO
// ============================================================

function TravelInfo({ item }: { item: BookingTableItem }) {
  return (
    <div className="space-y-2">
      <p
        className="text-foreground line-clamp-2 text-[12px] font-semibold leading-snug"
        title={item.subject || ''}
      >
        {item.subject || '-'}
      </p>

      <div className="flex items-start gap-1.5">
        <MapPin
          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500"
          aria-hidden="true"
        />
        <span
          className="text-muted-foreground line-clamp-2 text-[11px] leading-snug"
          title={item.destination || ''}
        >
          {item.destination || '-'}
        </span>
      </div>

      <span className="border-border/60 text-foreground inline-flex items-center gap-1.5 rounded-lg border bg-gradient-to-r from-slate-500/10 to-slate-500/5 px-2.5 py-0.5 text-[11px] font-medium tabular-nums">
        <UsersRound
          className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400"
          aria-hidden="true"
        />
        ผู้เดินทาง {item.countPeople ?? 0} คน
      </span>
    </div>
  );
}

// ============================================================
// DRIVER INFO
// ============================================================

function DriverInfo({
  item,
  onDriverChange,
}: {
  item: BookingTableItem;
  onDriverChange: (userCode: string) => Promise<void>;
}) {
  return (
    <div className="w-full min-w-0">
      <DriverSelect
        value={item.cUCode}
        bookingId={item.bookingId}
        startDate={String(item.startDate)}
        startTime={String(item.startTime)}
        endDate={String(item.endDate)}
        endTime={String(item.endTime)}
        driverName={item.driverName}
        driverPhone={item.driverPhone}
        onChange={onDriverChange}
      />
    </div>
  );
}

// ============================================================
// SKELETON LOADING & EMPTY STATES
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
            <div className="flex items-start gap-3">
              <div className="bg-muted h-[80px] w-[112px] shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2">
                <div className="bg-muted h-3.5 w-3/4 rounded" />
                <div className="bg-muted h-3 w-1/2 rounded" />
                <div className="bg-muted h-4 w-2/3 rounded" />
              </div>
            </div>
          </td>
          <td className={tdClass}>
            <div className="space-y-2">
              <div className="bg-muted h-3.5 w-3/4 rounded" />
              <div className="bg-muted h-3 w-1/2 rounded" />
              <div className="bg-muted h-3 w-5/6 rounded" />
            </div>
          </td>
          <td className={tdClass}>
            <div className="space-y-2">
              <div className="bg-muted h-3.5 w-4/5 rounded" />
              <div className="bg-muted h-3 w-3/5 rounded" />
            </div>
          </td>
          <td className={tdClass}>
            <div className="space-y-2">
              <div className="bg-muted h-3.5 w-full rounded" />
              <div className="bg-muted h-3 w-4/5 rounded" />
            </div>
          </td>
          <td className={tdClass}>
            <div className="bg-muted h-9 w-full rounded-xl" />
          </td>
          <td className={tdClass}>
            <div className="bg-muted mx-auto h-8 w-24 rounded-xl" />
          </td>
          <td className={tdClass}>
            <div className="bg-muted mx-auto h-9 w-9 rounded-xl" />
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
          className="border-border animate-pulse space-y-4 rounded-2xl border p-4"
        >
          <div className="flex items-center gap-3">
            <div className="bg-muted h-[80px] w-[112px] shrink-0 rounded-xl" />
            <div className="flex-1 space-y-2">
              <div className="bg-muted h-4 w-2/3 rounded" />
              <div className="bg-muted h-3 w-1/2 rounded" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="bg-muted h-3.5 w-3/4 rounded" />
            <div className="bg-muted h-3.5 w-full rounded" />
          </div>
          <div className="bg-muted h-9 w-full rounded-xl" />
        </div>
      ))}
    </div>
  );
}

function EmptyStatePanel() {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-14 text-center">
      <div className="h-13 w-13 mb-3 flex items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/15 to-teal-500/15 text-emerald-600 ring-1 ring-inset ring-emerald-500/20 dark:text-emerald-400">
        <SearchX className="h-6 w-6" aria-hidden="true" />
      </div>
      <p className="text-foreground text-sm font-semibold">
        ไม่พบรายการจองยานพาหนะ
      </p>
      <p className="text-muted-foreground mt-1 max-w-xs text-xs">
        ไม่มีข้อมูลที่ตรงกับเงื่อนไขการค้นหา
        ลองปรับเปลี่ยนตัวกรองวันที่หรือสถานะใหม่อีกครั้ง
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

// ============================================================
// IMAGE HELPER
// ============================================================

function getMainCarImage(carImage: unknown): string | null {
  if (!carImage) return null;

  if (Array.isArray(carImage)) {
    return typeof carImage[0] === 'string' ? carImage[0] : null;
  }

  if (typeof carImage !== 'string') return null;

  const value = carImage.trim();
  if (!value) return null;

  try {
    const parsed: unknown = JSON.parse(value);

    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const imageData = parsed as { main?: unknown; images?: unknown };

      if (typeof imageData.main === 'string' && imageData.main.trim()) {
        return imageData.main;
      }

      if (
        Array.isArray(imageData.images) &&
        typeof imageData.images[0] === 'string'
      ) {
        return imageData.images[0];
      }
    }

    if (Array.isArray(parsed) && typeof parsed[0] === 'string') {
      return parsed[0];
    }
  } catch {
    if (
      value.startsWith('/') ||
      value.startsWith('http://') ||
      value.startsWith('https://')
    ) {
      return value;
    }
  }

  return null;
}

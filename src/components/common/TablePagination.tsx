'use client';

import { useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';

export const DEFAULT_PAGE_SIZE_OPTIONS = [5, 10, 50, 100] as const;

export type PaginationTheme = 'emerald' | 'amber';

export interface TablePaginationProps {
  currentPage: number;
  totalPages: number;
  rowsPerPage: number;
  totalItems: number;
  isLoading?: boolean;
  pageSizeOptions?: readonly number[];
  theme?: PaginationTheme;
  ariaLabel?: string;
  onPageChange: (page: number) => void;
  onRowsPerPageChange: (rows: number) => void;
}

const themeMap: Record<
  PaginationTheme,
  {
    wrapperBg: string;
    selectFocus: string;
    totalHighlight: string;
    navButtonHover: string;
    activePageButton: string;
  }
> = {
  emerald: {
    wrapperBg: 'from-muted/30 via-muted/15 to-emerald-500/[0.04]',
    selectFocus:
      'hover:border-emerald-500/40 focus:border-emerald-500 focus:ring-emerald-500/20',
    totalHighlight: 'text-emerald-700 dark:text-emerald-300',
    navButtonHover:
      'hover:border-emerald-500/40 hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-300',
    activePageButton:
      'bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white shadow-sm shadow-emerald-600/25 ring-1 ring-inset ring-white/20',
  },
  amber: {
    wrapperBg: 'from-muted/30 via-muted/15 to-amber-500/[0.04]',
    selectFocus:
      'hover:border-amber-500/45 focus:border-amber-500 focus:ring-amber-500/20',
    totalHighlight: 'text-orange-700 dark:text-amber-300',
    navButtonHover:
      'hover:border-amber-500/45 hover:bg-amber-500/10 hover:text-amber-800 dark:hover:text-amber-300',
    activePageButton:
      'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white shadow-sm shadow-orange-500/25 ring-1 ring-inset ring-white/20',
  },
};

export default function TablePagination({
  currentPage,
  totalPages,
  rowsPerPage,
  totalItems,
  isLoading = false,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  theme = 'emerald',
  ariaLabel = 'การแบ่งหน้าตารางข้อมูล',
  onPageChange,
  onRowsPerPageChange,
}: TablePaginationProps) {
  const styles = themeMap[theme];

  const safeTotalPages = Math.max(1, totalPages);
  const safeCurrentPage = Math.min(Math.max(1, currentPage), safeTotalPages);

  const startItem =
    totalItems === 0 ? 0 : (safeCurrentPage - 1) * rowsPerPage + 1;
  const endItem = Math.min(safeCurrentPage * rowsPerPage, totalItems);

  const visiblePages = useMemo(
    () => getPageNumbers(safeCurrentPage, safeTotalPages),
    [safeCurrentPage, safeTotalPages],
  );

  if (!isLoading && totalItems === 0) {
    return null;
  }

  return (
    <div
      className={`border-border/80 flex shrink-0 flex-col gap-3.5 border-t bg-gradient-to-r px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 ${styles.wrapperBg}`}
    >
      {/* LEFT: PAGE SIZE SELECTOR & RANGE SUMMARY */}
      <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-start">
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground text-xs font-medium">
            แสดงหน้าละ
          </span>

          <select
            aria-label="จำนวนรายการต่อหน้า"
            value={rowsPerPage}
            disabled={isLoading}
            onChange={(event) =>
              onRowsPerPageChange(Number(event.target.value))
            }
            className={`border-border bg-background text-foreground shadow-2xs h-9 cursor-pointer rounded-xl border px-3 text-xs font-bold tabular-nums outline-none transition focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50 ${styles.selectFocus}`}
          >
            {pageSizeOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          <span className="text-muted-foreground text-xs font-medium">
            รายการ
          </span>
        </div>

        <span
          aria-hidden="true"
          className="bg-border hidden h-4 w-px sm:inline-block"
        />

        <p className="text-muted-foreground text-xs tabular-nums">
          แสดง{' '}
          <span className="text-foreground font-semibold">
            {isLoading ? '-' : startItem.toLocaleString('th-TH')}
          </span>
          {' - '}
          <span className="text-foreground font-semibold">
            {isLoading ? '-' : endItem.toLocaleString('th-TH')}
          </span>{' '}
          จากทั้งหมด{' '}
          <span className={`font-bold ${styles.totalHighlight}`}>
            {isLoading ? '...' : totalItems.toLocaleString('th-TH')}
          </span>{' '}
          รายการ
        </p>
      </div>

      {/* RIGHT: PAGE NAVIGATION CONTROLS */}
      <nav
        aria-label={ariaLabel}
        className="flex items-center justify-center gap-1 sm:justify-end"
      >
        {/* FIRST PAGE */}
        <button
          type="button"
          onClick={() => onPageChange(1)}
          disabled={isLoading || safeCurrentPage <= 1}
          aria-label="หน้าแรก"
          title="หน้าแรก"
          className={`border-border bg-background text-muted-foreground shadow-2xs flex h-9 w-9 items-center justify-center rounded-xl border transition disabled:pointer-events-none disabled:opacity-40 ${styles.navButtonHover}`}
        >
          <ChevronsLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* PREVIOUS PAGE */}
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, safeCurrentPage - 1))}
          disabled={isLoading || safeCurrentPage <= 1}
          aria-label="หน้าก่อนหน้า"
          title="หน้าก่อนหน้า"
          className={`border-border bg-background text-muted-foreground shadow-2xs inline-flex h-9 items-center gap-1 rounded-xl border px-2.5 text-xs font-semibold transition disabled:pointer-events-none disabled:opacity-40 ${styles.navButtonHover}`}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span className="hidden md:inline">ก่อนหน้า</span>
        </button>

        {/* PAGE NUMBERS */}
        <div className="flex items-center gap-1 px-0.5">
          {visiblePages.map((page, idx) =>
            page === '...' ? (
              <span
                key={`ellipsis-${idx}`}
                className="text-muted-foreground flex h-9 w-7 select-none items-center justify-center text-xs font-semibold"
              >
                ...
              </span>
            ) : (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange(page)}
                disabled={isLoading}
                aria-current={page === safeCurrentPage ? 'page' : undefined}
                className={`flex h-9 min-w-9 items-center justify-center rounded-xl px-2.5 text-xs font-bold tabular-nums transition-all duration-150 ${
                  page === safeCurrentPage
                    ? styles.activePageButton
                    : `border-border bg-background text-foreground shadow-2xs border ${styles.navButtonHover}`
                }`}
              >
                {page}
              </button>
            ),
          )}
        </div>

        {/* NEXT PAGE */}
        <button
          type="button"
          onClick={() =>
            onPageChange(Math.min(safeTotalPages, safeCurrentPage + 1))
          }
          disabled={isLoading || safeCurrentPage >= safeTotalPages}
          aria-label="หน้าถัดไป"
          title="หน้าถัดไป"
          className={`border-border bg-background text-muted-foreground shadow-2xs inline-flex h-9 items-center gap-1 rounded-xl border px-2.5 text-xs font-semibold transition disabled:pointer-events-none disabled:opacity-40 ${styles.navButtonHover}`}
        >
          <span className="hidden md:inline">ถัดไป</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* LAST PAGE */}
        <button
          type="button"
          onClick={() => onPageChange(safeTotalPages)}
          disabled={isLoading || safeCurrentPage >= safeTotalPages}
          aria-label="หน้าสุดท้าย"
          title="หน้าสุดท้าย"
          className={`border-border bg-background text-muted-foreground shadow-2xs flex h-9 w-9 items-center justify-center rounded-xl border transition disabled:pointer-events-none disabled:opacity-40 ${styles.navButtonHover}`}
        >
          <ChevronsRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}

function getPageNumbers(
  currentPage: number,
  totalPages: number,
): Array<number | '...'> {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  if (currentPage <= 3) {
    return [1, 2, 3, 4, '...', totalPages];
  }

  if (currentPage >= totalPages - 2) {
    return [
      1,
      '...',
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }

  return [
    1,
    '...',
    currentPage - 1,
    currentPage,
    currentPage + 1,
    '...',
    totalPages,
  ];
}

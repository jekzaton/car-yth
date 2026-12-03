'use client';

import { Fuel, Pencil, SearchX, Sparkles, Trash2 } from 'lucide-react';

import TablePagination from '@/components/common/TablePagination';

export type OilBrandItem = {
  id: number;
  oilName: string;
};

type OilBrandTableProps = {
  data: OilBrandItem[];
  isLoading: boolean;

  currentPage: number;
  rowsPerPage: number;
  totalPages: number;
  totalItems: number;

  onPageChange: (page: number) => void;
  onRowsPerPageChange: (rows: number) => void;

  onEdit: (item: OilBrandItem) => void;
  onDelete: (item: OilBrandItem) => void;
};

const thClass =
  'border-b border-border/80 bg-gradient-to-b from-muted/90 to-muted/60 px-4 py-3.5 text-xs font-semibold tracking-wide text-muted-foreground backdrop-blur-md sm:px-6';

const tdClass = 'px-4 py-3.5 align-middle sm:px-6';

export default function OilBrandTable({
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
}: OilBrandTableProps) {
  const safeTotalPages = Math.max(totalPages, 1);
  const safeCurrentPage = Math.min(Math.max(currentPage, 1), safeTotalPages);

  return (
    <section className="border-border/80 bg-card relative flex min-w-0 flex-col overflow-hidden rounded-3xl border shadow-sm transition-all duration-300">
      {/* TOP GRADIENT ACCENT LINE */}
      <div
        aria-hidden="true"
        className="h-1 w-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600"
      />

      {/* TABLE SECTION HEADER */}
      <div className="border-border/80 flex flex-wrap items-center justify-between gap-3 border-b bg-gradient-to-r from-amber-500/[0.06] via-orange-500/[0.03] to-transparent px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-600 text-white shadow-md shadow-orange-500/20 ring-1 ring-inset ring-white/25">
            <Fuel className="h-5 w-5" aria-hidden="true" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="bg-gradient-to-r from-slate-900 via-amber-950 to-orange-900 bg-clip-text text-sm font-extrabold tracking-tight text-transparent sm:text-base dark:from-white dark:via-amber-100 dark:to-orange-200">
                ตารางรายชื่อประเภทน้ำมัน
              </h2>

              <span className="shadow-2xs hidden items-center gap-1 rounded-full border border-amber-500/25 bg-gradient-to-r from-amber-500/15 to-orange-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-amber-800 sm:inline-flex dark:border-amber-400/25 dark:text-amber-200">
                <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                เชื้อเพลิงทั้งหมด
              </span>
            </div>

            <p className="text-muted-foreground text-xs">
              ตรวจสอบและจัดการชื่อประเภทน้ำมันสำหรับใช้บันทึกการเติมน้ำมัน
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="border-border/70 bg-background/80 text-muted-foreground hidden rounded-xl border px-3 py-1.5 text-xs font-medium tabular-nums sm:inline-flex">
            หน้าละ{' '}
            <strong className="mx-1 text-amber-700 dark:text-amber-300">
              {rowsPerPage}
            </strong>{' '}
            รายการ
          </span>

          <div className="shadow-2xs inline-flex items-center gap-2 rounded-xl border border-amber-500/25 bg-gradient-to-r from-amber-500/10 to-orange-500/10 px-3 py-1.5 text-xs font-semibold">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            <span className="text-muted-foreground">ทั้งหมด</span>
            <span className="tabular-nums text-amber-700 dark:text-amber-300">
              {isLoading ? '...' : totalItems.toLocaleString('th-TH')}
            </span>
            <span className="text-muted-foreground">รายการ</span>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="min-h-[340px] flex-1 overflow-x-auto">
        <table className="w-full min-w-[540px] border-collapse">
          <thead className="sticky top-0 z-10 shadow-[0_1px_0_0_var(--border)]">
            <tr>
              <th className={`${thClass} w-20 text-center`}>ลำดับ</th>
              <th className={`${thClass} text-left`}>ยี่ห้อ / ชนิดน้ำมัน</th>
              <th className={`${thClass} w-36 text-right`}>จัดการ</th>
            </tr>
          </thead>

          <tbody className="divide-border/70 divide-y">
            {isLoading ? (
              <LoadingRows rows={Math.min(rowsPerPage, 5)} />
            ) : data.length === 0 ? (
              <EmptyRow />
            ) : (
              data.map((item, index) => (
                <tr
                  key={item.id}
                  className="group transition-colors duration-150 hover:bg-gradient-to-r hover:from-amber-500/[0.04] hover:via-orange-500/[0.02] hover:to-transparent"
                >
                  {/* INDEX */}
                  <td className={`${tdClass} text-center`}>
                    <span className="border-border/60 bg-muted/60 text-muted-foreground inline-flex h-8 min-w-8 items-center justify-center rounded-xl border px-2 text-xs font-bold tabular-nums transition-colors group-hover:border-amber-500/35 group-hover:bg-amber-500/10 group-hover:text-amber-700 dark:group-hover:text-amber-300">
                      {(safeCurrentPage - 1) * rowsPerPage + index + 1}
                    </span>
                  </td>

                  {/* OIL */}
                  <td className={tdClass}>
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500/15 to-orange-500/15 text-amber-700 ring-1 ring-inset ring-amber-500/25 transition-transform duration-200 group-hover:scale-105 dark:text-amber-300">
                        <Fuel
                          className="h-5 w-5"
                          strokeWidth={2.2}
                          aria-hidden="true"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-foreground truncate text-sm font-bold">
                          {item.oilName || '-'}
                        </p>
                        <p className="text-muted-foreground mt-0.5 text-[11px]">
                          ประเภทน้ำมันเชื้อเพลิง
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* ACTION */}
                  <td className={tdClass}>
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        title={`แก้ไข ${item.oilName}`}
                        aria-label={`แก้ไข ${item.oilName}`}
                        className="group/btn inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-blue-500/25 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 px-3 text-xs font-semibold text-blue-800 transition-all hover:border-blue-500/45 hover:from-blue-500/20 hover:to-indigo-500/20 dark:border-blue-400/25 dark:text-blue-200"
                      >
                        <Pencil
                          className="h-3.5 w-3.5 transition-transform group-hover/btn:rotate-6"
                          aria-hidden="true"
                        />
                        <span className="hidden sm:inline">แก้ไข</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(item)}
                        title={`ลบ ${item.oilName}`}
                        aria-label={`ลบ ${item.oilName}`}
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
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* SHARED PAGINATION FOOTER */}
      <TablePagination
        currentPage={safeCurrentPage}
        totalPages={safeTotalPages}
        rowsPerPage={rowsPerPage}
        totalItems={totalItems}
        isLoading={isLoading}
        theme="amber"
        ariaLabel="การแบ่งหน้าตารางประเภทน้ำมัน"
        onPageChange={onPageChange}
        onRowsPerPageChange={onRowsPerPageChange}
      />
    </section>
  );
}

function LoadingRows({ rows }: { rows: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, index) => (
        <tr key={index} className="animate-pulse">
          <td className={`${tdClass} text-center`}>
            <div className="bg-muted mx-auto h-8 w-8 rounded-xl" />
          </td>
          <td className={tdClass}>
            <div className="flex items-center gap-3.5">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-500/15 to-orange-500/15" />
              <div className="space-y-1.5">
                <div className="bg-muted h-4 w-36 rounded-md" />
                <div className="bg-muted/70 h-3 w-24 rounded" />
              </div>
            </div>
          </td>
          <td className={tdClass}>
            <div className="flex justify-end gap-2">
              <div className="h-9 w-16 rounded-xl bg-gradient-to-r from-blue-500/15 to-indigo-500/15" />
              <div className="h-9 w-9 rounded-xl bg-rose-500/10" />
            </div>
          </td>
        </tr>
      ))}
    </>
  );
}

function EmptyRow() {
  return (
    <tr>
      <td colSpan={3} className="px-6 py-16">
        <div className="flex flex-col items-center justify-center text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/15 to-orange-500/15 text-amber-600 ring-1 ring-inset ring-amber-500/25 dark:text-amber-400">
            <SearchX className="h-6 w-6" aria-hidden="true" />
          </div>

          <p className="text-foreground text-sm font-bold">
            ไม่พบข้อมูลประเภทน้ำมัน
          </p>

          <p className="text-muted-foreground mt-1 text-xs">
            ยังไม่มีรายการ หรือไม่พบข้อมูลจากคำค้นหา
          </p>
        </div>
      </td>
    </tr>
  );
}

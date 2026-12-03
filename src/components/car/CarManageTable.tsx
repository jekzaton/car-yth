'use client';

import { CarFront, Pencil, SearchX, Sparkles, Trash2 } from 'lucide-react';

import CarImageCell from './CarImageCell';
import TableSkeleton from './TableSkeleton';

type CarItem = {
  id: number;
  carCode: string;
  carBrandSub?: string | null;
  carBrand?: string | null;
  licensePlate?: string | null;
  carImage?: string | null;
  status: 'active' | 'inactive';
};

type CarManageTableProps = {
  data: CarItem[];
  isLoading: boolean;
  currentPage: number;
  rowsPerPage: number;

  onEdit: (id: number) => void;
  onDelete: (car: CarItem) => void;
};

const thClass =
  'border-b border-border/80 bg-gradient-to-b from-muted/90 to-muted/60 px-4 py-3.5 text-left text-xs font-semibold tracking-wide text-muted-foreground backdrop-blur-md';

const tdClass = 'px-4 py-3.5 align-middle';

export default function CarManageTable({
  data,
  isLoading,
  currentPage,
  rowsPerPage,
  onEdit,
  onDelete,
}: CarManageTableProps) {
  return (
    <div className="flex flex-1 flex-col">
      {/* TABLE SECTION HEADER */}
      <div className="border-border/80 flex flex-wrap items-center justify-between gap-3 border-b bg-gradient-to-r from-blue-500/[0.06] via-indigo-500/[0.03] to-transparent px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white shadow-md shadow-blue-600/20 ring-1 ring-inset ring-white/25">
            <CarFront className="h-5 w-5" aria-hidden="true" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-900 bg-clip-text text-sm font-extrabold tracking-tight text-transparent sm:text-base dark:from-white dark:via-blue-100 dark:to-indigo-200">
                ตารางข้อมูลยานพาหนะทั้งหมด
              </h2>

              <span className="shadow-2xs hidden items-center gap-1 rounded-full border border-blue-500/25 bg-gradient-to-r from-blue-500/15 to-indigo-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-blue-800 sm:inline-flex dark:border-blue-400/25 dark:text-blue-200">
                <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                ทะเบียน & สถานะรถ
              </span>
            </div>

            <p className="text-muted-foreground text-xs">
              ตรวจสอบรูปรถ รหัสรถ ยี่ห้อ รุ่นย่อย ทะเบียนรถ และสถานะการใช้งาน
            </p>
          </div>
        </div>

        <span className="border-border/70 bg-background/80 text-muted-foreground hidden rounded-xl border px-3 py-1.5 text-xs font-medium tabular-nums sm:inline-flex">
          หน้าละ{' '}
          <strong className="mx-1 text-blue-700 dark:text-blue-300">
            {rowsPerPage}
          </strong>{' '}
          รายการ
        </span>
      </div>

      {/* DESKTOP TABLE */}
      <div className="hidden min-h-[380px] flex-1 overflow-x-auto xl:block xl:min-h-[420px]">
        <table className="w-full min-w-[1040px] border-collapse">
          <thead className="sticky top-0 z-10 shadow-[0_1px_0_0_var(--border)]">
            <tr>
              <th className={`${thClass} w-14 text-center`}>#</th>
              <th className={`${thClass} w-28`}>รูปรถ</th>
              <th className={`${thClass} w-32`}>รหัสรถ</th>
              <th className={`${thClass} min-w-44`}>รุ่นรถ / รุ่นย่อย</th>
              <th className={`${thClass} min-w-36`}>ยี่ห้อรถ</th>
              <th className={`${thClass} w-36`}>ทะเบียนรถ</th>
              <th className={`${thClass} w-32`}>สถานะ</th>
              <th className={`${thClass} w-36 text-right`}>จัดการ</th>
            </tr>
          </thead>

          <tbody className="divide-border/70 divide-y">
            {isLoading ? (
              <TableSkeleton rows={Math.min(rowsPerPage, 5)} theme="blue" />
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-16 text-center">
                  <div className="h-13 w-13 mx-auto mb-3 flex items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/15 to-indigo-500/15 text-blue-600 ring-1 ring-inset ring-blue-500/25 dark:text-blue-400">
                    <SearchX className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <p className="text-foreground text-sm font-semibold">
                    ไม่พบข้อมูลยานพาหนะ
                  </p>
                  <p className="text-muted-foreground mt-1 text-xs">
                    ลองเปลี่ยนคำค้นหาหรือตัวกรองสถานะใหม่อีกครั้ง
                  </p>
                </td>
              </tr>
            ) : (
              data.map((car, index) => {
                const isActive = car.status === 'active';
                const carTitle =
                  `${car.carBrand || ''} ${car.carBrandSub || ''}`.trim() ||
                  'รูปรถยนต์';

                return (
                  <tr
                    key={car.id}
                    className="group transition-colors duration-150 hover:bg-gradient-to-r hover:from-blue-500/[0.04] hover:via-indigo-500/[0.02] hover:to-transparent"
                  >
                    <td className={`${tdClass} text-center`}>
                      <span className="border-border/60 bg-muted/60 text-muted-foreground inline-flex h-7 min-w-7 items-center justify-center rounded-lg border px-1.5 text-xs font-semibold tabular-nums transition-colors group-hover:border-blue-500/35 group-hover:bg-blue-500/10 group-hover:text-blue-700 dark:group-hover:text-blue-300">
                        {(currentPage - 1) * rowsPerPage + index + 1}
                      </span>
                    </td>

                    <td className={tdClass}>
                      <CarImageCell
                        key={`${car.id}-${car.carImage ?? 'no-image'}`}
                        src={car.carImage}
                        alt={carTitle}
                      />
                    </td>

                    <td className={tdClass}>
                      <span className="inline-flex rounded-lg border border-blue-500/25 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 px-2.5 py-1 text-xs font-extrabold tabular-nums text-blue-700 dark:text-blue-300">
                        {car.carCode}
                      </span>
                    </td>

                    <td className={tdClass}>
                      <span className="text-foreground text-sm font-bold">
                        {car.carBrandSub || '-'}
                      </span>
                    </td>

                    <td className={tdClass}>
                      <span className="text-foreground/90 text-sm font-medium">
                        {car.carBrand || '-'}
                      </span>
                    </td>

                    <td className={tdClass}>
                      <span className="shadow-2xs inline-flex items-center rounded-md border border-slate-300/90 bg-gradient-to-b from-white to-slate-100 px-2.5 py-1 text-xs font-bold tabular-nums text-slate-800 dark:border-slate-700 dark:from-slate-800 dark:to-slate-900 dark:text-slate-100">
                        {car.licensePlate || '-'}
                      </span>
                    </td>

                    <td className={tdClass}>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                          isActive
                            ? 'border-emerald-500/25 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'border-rose-500/25 bg-rose-500/15 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isActive ? 'bg-emerald-500' : 'bg-rose-500'
                          }`}
                        />
                        {isActive ? 'ใช้งาน' : 'ไม่ใช้งาน'}
                      </span>
                    </td>

                    <td className={tdClass}>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => onEdit(car.id)}
                          className="group/btn inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-blue-500/25 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 px-3 text-xs font-semibold text-blue-800 transition-all hover:border-blue-500/45 hover:from-blue-500/20 hover:to-indigo-500/20 dark:border-blue-400/25 dark:text-blue-200"
                        >
                          <Pencil
                            className="h-3.5 w-3.5 transition-transform group-hover/btn:rotate-6"
                            aria-hidden="true"
                          />
                          แก้ไข
                        </button>

                        <button
                          type="button"
                          onClick={() => onDelete(car)}
                          title="ลบข้อมูลยานพาหนะ"
                          aria-label="ลบข้อมูลยานพาหนะ"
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
      </div>

      {/* TABLET / MOBILE CARDS */}
      <div className="min-h-[340px] flex-1 xl:hidden">
        {isLoading ? (
          <div className="grid gap-4 p-4 md:grid-cols-2 lg:p-5">
            {Array.from({ length: Math.min(rowsPerPage, 4) }).map((_, i) => (
              <div
                key={i}
                className="border-border animate-pulse space-y-3 rounded-2xl border p-4"
              >
                <div className="bg-muted h-5 w-1/3 rounded" />
                <div className="bg-muted/70 h-28 rounded-xl" />
                <div className="bg-muted h-9 rounded-xl" />
              </div>
            ))}
          </div>
        ) : data.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <div className="h-13 w-13 mb-3 flex items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/15 to-indigo-500/15 text-blue-600 ring-1 ring-inset ring-blue-500/25 dark:text-blue-400">
              <SearchX className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="text-foreground text-sm font-semibold">
              ไม่พบข้อมูลยานพาหนะ
            </p>
            <p className="text-muted-foreground mt-1 text-xs">
              ลองเปลี่ยนคำค้นหาหรือตัวกรองสถานะใหม่อีกครั้ง
            </p>
          </div>
        ) : (
          <div className="grid gap-4 p-4 md:grid-cols-2 lg:p-5">
            {data.map((car, index) => {
              const isActive = car.status === 'active';
              const rowNumber = (currentPage - 1) * rowsPerPage + index + 1;
              const carTitle =
                `${car.carBrand || ''} ${car.carBrandSub || ''}`.trim() ||
                'ไม่ระบุข้อมูลรถ';

              return (
                <article
                  key={car.id}
                  className="border-border/80 bg-card shadow-xs group relative flex flex-col justify-between overflow-hidden rounded-2xl border transition-all hover:border-blue-500/40 hover:shadow-md"
                >
                  <div
                    aria-hidden="true"
                    className="h-1 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600"
                  />

                  <div className="space-y-3 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded-lg bg-gradient-to-r from-blue-500/15 to-indigo-500/15 px-2.5 py-1 text-[11px] font-bold tabular-nums text-blue-800 ring-1 ring-inset ring-blue-500/25 dark:text-blue-200">
                        #{rowNumber} · {car.carCode}
                      </span>

                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                          isActive
                            ? 'border-emerald-500/25 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'border-rose-500/25 bg-rose-500/15 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {isActive ? 'ใช้งาน' : 'ไม่ใช้งาน'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <CarImageCell
                        key={`${car.id}-${car.carImage ?? 'no-image'}`}
                        src={car.carImage}
                        alt={carTitle}
                      />

                      <div className="min-w-0 flex-1">
                        <p className="text-foreground truncate text-sm font-bold">
                          {carTitle}
                        </p>
                        <p className="text-muted-foreground mt-0.5 text-xs font-semibold tabular-nums">
                          ทะเบียน: {car.licensePlate || '-'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="border-border/70 bg-muted/25 flex items-center justify-end gap-2 border-t px-4 py-3">
                    <button
                      type="button"
                      onClick={() => onEdit(car.id)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-blue-500/25 bg-blue-500/10 px-3 text-xs font-semibold text-blue-800 dark:text-blue-200"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      แก้ไข
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(car)}
                      aria-label="ลบข้อมูลยานพาหนะ"
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

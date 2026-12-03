'use client';

import {
  CarFront,
  CirclePlus,
  LoaderCircle,
  Pencil,
  SearchX,
  Trash2,
} from 'lucide-react';

export type CarType = {
  typeCarId: number;
  typeName: string;
};

type TableCarTypeProps = {
  items: CarType[];
  loading: boolean;
  deletingId?: number | null;

  onCreate: () => void;
  onEdit: (item: CarType) => void;
  onDelete: (item: CarType) => void;
};

const thClass =
  'border-b border-border/80 bg-gradient-to-b from-muted/90 to-muted/60 px-5 py-3.5 text-xs font-semibold tracking-wide text-muted-foreground backdrop-blur-md';

const tdClass = 'px-5 py-3.5 align-middle';

export default function TableCarType({
  items,
  loading,
  deletingId = null,
  onCreate,
  onEdit,
  onDelete,
}: TableCarTypeProps) {
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse">
        {/* ================= HEADER ================= */}
        <thead>
          <tr>
            <th className={`${thClass} w-20 text-center`}>#</th>
            <th className={`${thClass} text-left`}>ประเภทรถ</th>
            <th className={`${thClass} w-48 text-right`}>จัดการ</th>
          </tr>
        </thead>

        {/* ================= BODY ================= */}
        <tbody className="divide-border/70 divide-y">
          {/* LOADING */}
          {loading ? (
            Array.from({ length: 4 }).map((_, index) => (
              <tr key={index} className="animate-pulse">
                <td className={`${tdClass} text-center`}>
                  <div className="bg-muted mx-auto h-8 w-8 rounded-xl" />
                </td>
                <td className={tdClass}>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500/15 to-indigo-500/15" />
                    <div className="bg-muted h-4 w-44 rounded-md" />
                  </div>
                </td>
                <td className={tdClass}>
                  <div className="flex justify-end gap-2">
                    <div className="h-9 w-16 rounded-xl bg-gradient-to-r from-blue-500/15 to-indigo-500/15" />
                    <div className="h-9 w-16 rounded-xl bg-rose-500/10" />
                  </div>
                </td>
              </tr>
            ))
          ) : items.length === 0 ? (
            /* ================= EMPTY ================= */
            <tr>
              <td colSpan={3}>
                <div className="flex min-h-72 flex-col items-center justify-center px-6 py-12 text-center">
                  <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/15 to-indigo-500/15 text-blue-600 ring-1 ring-inset ring-blue-500/25 dark:text-blue-400">
                    <SearchX className="h-6 w-6" aria-hidden="true" />
                  </div>

                  <p className="text-foreground text-sm font-bold">
                    ไม่พบข้อมูลประเภทรถ
                  </p>

                  <p className="text-muted-foreground mt-1 text-xs">
                    เพิ่มประเภทรถใหม่ หรือเปลี่ยนคำค้นหาเพื่อเริ่มต้นใช้งาน
                  </p>

                  <button
                    type="button"
                    onClick={onCreate}
                    className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-4 text-xs font-bold text-white shadow-md shadow-blue-600/20 transition hover:-translate-y-0.5 hover:from-blue-700 hover:via-indigo-700 hover:to-violet-700"
                  >
                    <CirclePlus className="h-4 w-4" aria-hidden="true" />
                    <span>เพิ่มประเภทรถ</span>
                  </button>
                </div>
              </td>
            </tr>
          ) : (
            /* ================= DATA ================= */
            items.map((item, index) => (
              <tr
                key={item.typeCarId}
                className="group transition-colors duration-150 hover:bg-gradient-to-r hover:from-blue-500/[0.04] hover:via-indigo-500/[0.02] hover:to-transparent"
              >
                {/* INDEX */}
                <td className={`${tdClass} text-center`}>
                  <span className="border-border/60 bg-muted/60 text-muted-foreground inline-flex h-8 min-w-8 items-center justify-center rounded-xl border px-2 text-xs font-bold tabular-nums transition-colors group-hover:border-blue-500/35 group-hover:bg-blue-500/10 group-hover:text-blue-700 dark:group-hover:text-blue-300">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </td>

                {/* TYPE NAME */}
                <td className={tdClass}>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/15 to-indigo-500/15 text-blue-700 ring-1 ring-inset ring-blue-500/25 transition-transform duration-200 group-hover:scale-105 dark:text-blue-300">
                      <CarFront className="h-5 w-5" aria-hidden="true" />
                    </div>

                    <div className="min-w-0">
                      <p className="text-foreground truncate text-sm font-bold">
                        {item.typeName}
                      </p>
                    </div>
                  </div>
                </td>

                {/* ACTION */}
                <td className={tdClass}>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(item)}
                      title={`แก้ไข ${item.typeName}`}
                      className="group/btn inline-flex h-9 items-center gap-1.5 rounded-xl border border-blue-500/25 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 px-3 text-xs font-semibold text-blue-800 transition-all hover:border-blue-500/45 hover:from-blue-500/20 hover:to-indigo-500/20 dark:border-blue-400/25 dark:text-blue-200"
                    >
                      <Pencil
                        className="h-3.5 w-3.5 transition-transform group-hover/btn:rotate-6"
                        aria-hidden="true"
                      />
                      แก้ไข
                    </button>

                    <button
                      type="button"
                      disabled={deletingId === item.typeCarId}
                      onClick={() => onDelete(item)}
                      title={`ลบ ${item.typeName}`}
                      className="group/btn min-w-18 inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 text-xs font-semibold text-rose-600 transition-all hover:border-rose-500/45 hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:text-rose-400"
                    >
                      {deletingId === item.typeCarId ? (
                        <>
                          <LoaderCircle
                            className="h-3.5 w-3.5 animate-spin"
                            aria-hidden="true"
                          />
                          <span>ลบ...</span>
                        </>
                      ) : (
                        <>
                          <Trash2
                            className="h-3.5 w-3.5 transition-transform group-hover/btn:scale-110"
                            aria-hidden="true"
                          />
                          <span>ลบ</span>
                        </>
                      )}
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

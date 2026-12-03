'use client';

import { Fuel, Plus, Search, Sparkles, X } from 'lucide-react';

type OilBrandHeaderProps = {
  search: string;
  total: number;

  onSearchChange: (value: string) => void;
  onCreate: () => void;
};

export default function OilBrandHeader({
  search,
  total,
  onSearchChange,
  onCreate,
}: OilBrandHeaderProps) {
  return (
    <section className="border-border/80 bg-card text-card-foreground relative overflow-hidden rounded-3xl border shadow-sm">
      {/* TOP GRADIENT ACCENT BAR */}
      <div
        aria-hidden="true"
        className="h-1.5 w-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600"
      />

      {/* AMBIENT GLOWS */}
      <div
        aria-hidden="true"
        className="bg-amber-500/12 pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 left-1/4 h-64 w-64 rounded-full bg-orange-500/10 blur-3xl"
      />

      <div className="relative space-y-5 bg-gradient-to-br from-amber-500/[0.06] via-orange-500/[0.03] to-rose-500/[0.04] p-5 sm:p-6">
        {/* TOP HEADER */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
            <div className="h-13 w-13 flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-600 text-white shadow-lg shadow-orange-500/25 ring-1 ring-inset ring-white/30 sm:h-14 sm:w-14">
              <Fuel
                className="h-6 w-6 sm:h-7 sm:w-7"
                strokeWidth={2.2}
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="bg-gradient-to-r from-slate-900 via-amber-950 to-orange-900 bg-clip-text text-xl font-extrabold tracking-tight text-transparent sm:text-2xl dark:from-white dark:via-amber-100 dark:to-orange-200">
                  ประเภทน้ำมัน
                </h1>

                <span className="shadow-2xs inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-500/25 bg-gradient-to-r from-amber-500/15 via-orange-500/15 to-rose-500/15 px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-amber-800 dark:border-amber-400/25 dark:text-amber-200">
                  <Sparkles
                    className="h-3 w-3 text-amber-600 dark:text-amber-400"
                    aria-hidden="true"
                  />
                  {total.toLocaleString('th-TH')} รายการ
                </span>
              </div>

              <p className="text-muted-foreground mt-1 text-xs sm:text-sm">
                จัดการประเภทน้ำมันเชื้อเพลิงสำหรับใช้บันทึกข้อมูลการเติมน้ำมันรถยนต์
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCreate}
            className="group inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600 px-5 text-xs font-bold text-white shadow-md shadow-orange-500/25 ring-1 ring-inset ring-white/25 transition-all duration-200 hover:-translate-y-0.5 hover:from-amber-600 hover:via-orange-600 hover:to-rose-700 hover:shadow-lg hover:shadow-orange-500/30 active:translate-y-0 sm:w-auto sm:min-w-44 sm:text-sm"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/25 transition-transform duration-200 group-hover:scale-105">
              <Plus className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
            </span>
            <span>เพิ่มประเภทน้ำมัน</span>
          </button>
        </div>

        {/* SEARCH AREA */}
        <div className="border-border/70 bg-muted/25 rounded-2xl border p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500/15 to-orange-500/15 text-amber-700 ring-1 ring-inset ring-amber-500/25 dark:text-amber-300">
              <Search
                className="h-4 w-4"
                strokeWidth={2.2}
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <p className="text-foreground text-xs font-extrabold sm:text-sm">
                ค้นหาประเภทน้ำมัน
              </p>
              <p className="text-muted-foreground mt-0.5 text-[11px]">
                ค้นหาจากชื่อ เช่น E20, Gasohol 95, Gasohol 91 หรือ Diesel
              </p>
            </div>
          </div>

          <div className="border-border bg-background shadow-2xs flex h-11 w-full items-center gap-3 rounded-xl border px-3.5 transition-all duration-200 focus-within:border-amber-500 focus-within:ring-4 focus-within:ring-amber-500/10 hover:border-amber-500/40">
            <Search
              className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
              strokeWidth={2.2}
              aria-hidden="true"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="ค้นหาประเภทน้ำมัน..."
              className="text-foreground placeholder:text-muted-foreground h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-sm font-medium outline-none focus:ring-0"
            />

            {search && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="ล้างคำค้นหา"
                title="ล้างคำค้นหา"
                className="text-muted-foreground inline-flex h-7 shrink-0 items-center justify-center gap-1 rounded-lg px-2 text-[11px] font-semibold transition hover:bg-rose-500/10 hover:text-rose-600"
              >
                <X
                  className="h-3.5 w-3.5"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">ล้าง</span>
              </button>
            )}
          </div>

          {search.trim() && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/20 bg-gradient-to-r from-amber-500/10 to-orange-500/10 px-3.5 py-2">
              <p className="text-muted-foreground min-w-0 truncate text-xs">
                ผลการค้นหา
                <span className="text-foreground mx-1 font-bold">
                  “{search.trim()}”
                </span>
              </p>

              <span className="shrink-0 text-xs font-extrabold tabular-nums text-amber-700 dark:text-amber-300">
                พบ {total.toLocaleString('th-TH')} รายการ
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

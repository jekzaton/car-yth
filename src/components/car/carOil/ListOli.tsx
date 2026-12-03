'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  CalendarDays,
  CarFront,
  Droplets,
  Fuel,
  Gauge,
  Pencil,
  SearchX,
  Sparkles,
  Trash2,
  UserRound,
  Wallet,
} from 'lucide-react';

import type { CarOilItem } from '@/types/carOilType';
import UsageHeader from './UsageHeader';
import CarOilModal from './CarOilModal';
import DeleteCarOilModal from './DeleteCarOilModal';
import TablePagination from '@/components/common/TablePagination';
import api from '@/lib/axios';

type OilRecordItem = CarOilItem & {
  carName?: string | null;
  carBrandName?: string | null;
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

export default function ListOli() {
  const [data, setData] = useState<OilRecordItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<OilRecordItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<OilRecordItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchOil = useCallback(async (silent = false) => {
    try {
      if (!silent) {
        setIsLoading(true);
      }

      const response = await api.get('/api/cars/car-oil', {
        params: {
          _t: Date.now(),
        },
        headers: {
          'Cache-Control': 'no-cache',
          Pragma: 'no-cache',
        },
      });

      const items: OilRecordItem[] = Array.isArray(response.data?.data)
        ? response.data.data
        : [];

      setData(items);
    } catch (error) {
      console.error('โหลดข้อมูลน้ำมันไม่สำเร็จ:', error);
      if (!silent) {
        setData([]);
        toast.error('ไม่สามารถโหลดข้อมูลการเติมน้ำมันได้');
      }
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void fetchOil(false);

    const handleFocus = () => {
      void fetchOil(true);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void fetchOil(true);
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [fetchOil]);

  // FILTER
  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return data.filter((item) => {
      const matchesSearch =
        !keyword ||
        [
          item.carCode,
          item.carName,
          item.carBrand,
          item.carBrandName,
          item.carBrandSub,
          item.licensePlate,
          item.driverName,
          item.driverCode,
          item.oilName,
          item.kmDetail,
        ]
          .filter((value) => value !== null && value !== undefined)
          .some((value) => String(value).toLowerCase().includes(keyword));

      if (!matchesSearch) {
        return false;
      }

      const oilDate = normalizeOilDate(item.dateOil);

      if (startDate && oilDate < startDate) {
        return false;
      }

      if (endDate && oilDate > endDate) {
        return false;
      }

      return true;
    });
  }, [data, search, startDate, endDate]);

  // PAGINATION
  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);

  const paginatedData = useMemo(() => {
    const start = (safeCurrentPage - 1) * rowsPerPage;
    return filtered.slice(start, start + rowsPerPage);
  }, [filtered, safeCurrentPage, rowsPerPage]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const scrollContainerHeightClass = getTableScrollHeightClass(
    rowsPerPage,
    paginatedData.length,
    isLoading,
  );

  const handleDelete = (item: OilRecordItem) => {
    setDeletingItem(item);
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;

    try {
      setIsDeleting(true);

      await api.delete(`/api/cars/car-oil/${deletingItem.id}`);

      toast.success('ลบข้อมูลการเติมน้ำมันเรียบร้อยแล้ว');
      setDeletingItem(null);

      await fetchOil(true);
    } catch (error) {
      console.error('Delete car oil error:', error);

      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message || 'ไม่สามารถลบข้อมูลการเติมน้ำมันได้',
        );
      } else {
        toast.error('เกิดข้อผิดพลาดในการลบข้อมูล');
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCreate = () => {
    setEditingItem(null);
    setModalOpen(true);
  };

  const handleEdit = (item: OilRecordItem) => {
    setEditingItem(item);
    setModalOpen(true);
  };

  return (
    <div className="space-y-5">
      <UsageHeader
        search={search}
        total={filtered.length}
        startDate={startDate}
        endDate={endDate}
        onSearchChange={(value) => {
          setSearch(value);
          setCurrentPage(1);
        }}
        onStartDateChange={(value) => {
          setStartDate(value);
          setCurrentPage(1);
        }}
        onEndDateChange={(value) => {
          setEndDate(value);
          setCurrentPage(1);
        }}
        onClearDate={() => {
          setSearch('');
          setStartDate('');
          setEndDate('');
          setCurrentPage(1);
        }}
        onCreate={handleCreate}
      />

      {/* ================= TABLE SECTION ================= */}
      <section className="border-border/80 bg-card relative flex min-w-0 flex-col overflow-hidden rounded-2xl border shadow-sm transition-all duration-300">
        {/* TOP GRADIENT ACCENT LINE */}
        <div
          aria-hidden="true"
          className="h-1 w-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500"
        />

        {/* TABLE HEADER BAR */}
        <div className="border-border/80 flex flex-wrap items-center justify-between gap-3 border-b bg-gradient-to-r from-amber-500/[0.06] via-orange-500/[0.03] to-transparent px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 text-white shadow-md shadow-orange-500/20 ring-1 ring-inset ring-white/25">
              <Fuel className="h-5 w-5" aria-hidden="true" />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="bg-gradient-to-r from-slate-900 via-amber-950 to-orange-900 bg-clip-text text-sm font-extrabold tracking-tight text-transparent sm:text-base dark:from-white dark:via-amber-100 dark:to-orange-200">
                  ตารางบันทึกการเติมน้ำมันเชื้อเพลิง
                </h2>

                <span className="shadow-2xs hidden items-center gap-1 rounded-full border border-amber-500/25 bg-gradient-to-r from-amber-500/15 to-orange-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-amber-800 sm:inline-flex dark:border-amber-400/25 dark:text-amber-200">
                  <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                  ปริมาณ & ค่าใช้จ่าย
                </span>
              </div>

              <p className="text-muted-foreground text-xs">
                รายละเอียดชนิดน้ำมัน ปริมาณลิตร เลขไมล์ และยอดเงินที่เบิกจ่าย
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
                {isLoading ? '...' : filtered.length.toLocaleString('th-TH')}
              </span>
              <span className="text-muted-foreground">รายการ</span>
            </div>
          </div>
        </div>

        {/* ================= DESKTOP TABLE ================= */}
        <div className="hidden flex-1 xl:block">
          <div
            className={`w-full overflow-x-auto overflow-y-auto overscroll-contain transition-all duration-300 ${scrollContainerHeightClass}`}
          >
            <table className="w-full min-w-[1140px] border-collapse">
              <thead className="sticky top-0 z-10 shadow-[0_1px_0_0_var(--border)]">
                <tr>
                  <th className={`${thClass} w-14 text-center`}>#</th>
                  <th className={`${thClass} min-w-60`}>รถ / ทะเบียน</th>
                  <th className={`${thClass} min-w-52`}>พนักงานขับรถ</th>
                  <th className={`${thClass} min-w-56`}>
                    วันที่เติม / เลขไมล์
                  </th>
                  <th className={`${thClass} min-w-72`}>
                    รายละเอียดการเติมน้ำมัน
                  </th>
                  <th className={`${thClass} w-36 text-right`}>จัดการ</th>
                </tr>
              </thead>

              <tbody className="divide-border/70 divide-y">
                {isLoading ? (
                  <DesktopSkeletonRows rows={Math.min(rowsPerPage, 5)} />
                ) : paginatedData.length === 0 ? (
                  <EmptyTableRow />
                ) : (
                  paginatedData.map((item, index) => {
                    const rowIndex =
                      (safeCurrentPage - 1) * rowsPerPage + index + 1;
                    const carTitle = getCarDisplayName(item);

                    return (
                      <tr
                        key={item.id}
                        className="group transition-colors duration-150 hover:bg-gradient-to-r hover:from-amber-500/[0.04] hover:via-orange-500/[0.02] hover:to-transparent"
                      >
                        {/* INDEX */}
                        <td className={`${tdClass} text-center`}>
                          <span className="border-border/60 bg-muted/60 text-muted-foreground inline-flex h-7 min-w-7 items-center justify-center rounded-lg border px-1.5 text-xs font-semibold tabular-nums transition-colors group-hover:border-amber-500/35 group-hover:bg-amber-500/10 group-hover:text-amber-800 dark:group-hover:text-amber-300">
                            {rowIndex}
                          </span>
                        </td>

                        {/* CAR */}
                        <td className={tdClass}>
                          <div className="flex items-start gap-3">
                            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500/15 to-rose-500/15 text-orange-700 ring-1 ring-inset ring-orange-500/25 dark:text-orange-300">
                              <CarFront
                                className="h-5 w-5"
                                aria-hidden="true"
                              />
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
                        </td>

                        {/* DRIVER */}
                        <td className={tdClass}>
                          <div className="flex items-start gap-2.5">
                            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500/15 to-orange-500/15 text-amber-700 ring-1 ring-inset ring-amber-500/25 dark:text-amber-300">
                              <UserRound
                                className="h-4 w-4"
                                aria-hidden="true"
                              />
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

                        {/* DATE / KM */}
                        <td className={tdClass}>
                          <DateAndMileageCard item={item} />
                        </td>

                        {/* OIL DETAIL */}
                        <td className={tdClass}>
                          <OilDetailCard item={item} />
                        </td>

                        {/* ACTION */}
                        <td className={tdClass}>
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleEdit(item)}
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
                              onClick={() => handleDelete(item)}
                              title="ลบข้อมูลการเติมน้ำมัน"
                              aria-label="ลบข้อมูลการเติมน้ำมัน"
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
        </div>

        {/* ================= TABLET / MOBILE CARDS ================= */}
        <div className="min-h-[340px] flex-1 xl:hidden">
          {isLoading ? (
            <MobileSkeletonCards count={Math.min(rowsPerPage, 4)} />
          ) : paginatedData.length === 0 ? (
            <EmptyStatePanel />
          ) : (
            <div className="grid gap-4 p-4 md:grid-cols-2 lg:p-5">
              {paginatedData.map((item, index) => {
                const rowIndex =
                  (safeCurrentPage - 1) * rowsPerPage + index + 1;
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

                      {/* DATE & MILEAGE */}
                      <DateAndMileageCard item={item} />

                      {/* OIL DETAIL */}
                      <OilDetailCard item={item} />
                    </div>

                    {/* FOOTER ACTION */}
                    <div className="border-border/70 bg-muted/25 flex items-center justify-end gap-2 border-t px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleEdit(item)}
                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-amber-500/25 bg-gradient-to-r from-amber-500/10 to-orange-500/10 px-3.5 text-xs font-semibold text-amber-900 transition hover:border-amber-500/45 dark:text-amber-200"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        แก้ไข
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        aria-label="ลบข้อมูลการเติมน้ำมัน"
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
          totalPages={totalPages}
          rowsPerPage={rowsPerPage}
          totalItems={filtered.length}
          isLoading={isLoading}
          theme="amber"
          ariaLabel="การแบ่งหน้าตารางการเติมน้ำมันเชื้อเพลิง"
          onPageChange={setCurrentPage}
          onRowsPerPageChange={(value) => {
            setRowsPerPage(value);
            setCurrentPage(1);
          }}
        />
      </section>

      <CarOilModal
        isOpen={modalOpen}
        editingItem={editingItem}
        onClose={() => {
          setModalOpen(false);
          setEditingItem(null);
        }}
        onSuccess={async () => {
          await fetchOil(true);
        }}
      />

      <DeleteCarOilModal
        isOpen={Boolean(deletingItem)}
        item={deletingItem}
        isDeleting={isDeleting}
        onClose={() => {
          if (isDeleting) return;
          setDeletingItem(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

// ============================================================
// SUB COMPONENTS
// ============================================================

function DateAndMileageCard({ item }: { item: OilRecordItem }) {
  return (
    <div className="border-border/70 bg-muted/20 space-y-2 rounded-xl border p-3">
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300">
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
        </div>

        <div className="min-w-0">
          <p className="text-muted-foreground text-[10px] font-semibold">
            วันที่และเวลาที่เติม
          </p>
          <p className="text-foreground text-xs font-bold tabular-nums">
            {formatThaiDateTime(item.dateOil)}
          </p>
        </div>
      </div>

      <div className="border-border/60 flex items-center gap-2.5 border-t pt-2">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-500/15 text-orange-700 dark:text-orange-300">
          <Gauge className="h-4 w-4" aria-hidden="true" />
        </div>

        <div className="min-w-0">
          <p className="text-muted-foreground text-[10px] font-semibold">
            เลขไมล์ขณะเติม
          </p>
          <p className="text-foreground text-xs font-extrabold tabular-nums">
            {formatNumber(item.kmDetail)} กม.
          </p>
        </div>
      </div>
    </div>
  );
}

function OilDetailCard({ item }: { item: OilRecordItem }) {
  return (
    <div className="border-border/70 bg-muted/20 overflow-hidden rounded-xl border">
      {/* OIL TYPE */}
      <div className="flex items-center justify-between gap-3 px-3 py-2">
        <div className="text-muted-foreground flex items-center gap-2 text-xs">
          <Fuel
            className="h-3.5 w-3.5 shrink-0 text-amber-500"
            aria-hidden="true"
          />
          <span>ชนิดน้ำมัน</span>
        </div>

        <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-xs font-bold text-amber-800 ring-1 ring-inset ring-amber-500/25 dark:text-amber-300">
          {item.oilName || '-'}
        </span>
      </div>

      {/* LITER */}
      <div className="border-border/60 flex items-center justify-between gap-3 border-t px-3 py-2">
        <div className="text-muted-foreground flex items-center gap-2 text-xs">
          <Droplets
            className="h-3.5 w-3.5 shrink-0 text-cyan-600 dark:text-cyan-400"
            aria-hidden="true"
          />
          <span>ปริมาณที่เติม</span>
        </div>

        <span className="text-foreground text-xs font-bold tabular-nums">
          {formatNumber(item.literOil)} ลิตร
        </span>
      </div>

      {/* PRICE */}
      <div className="from-amber-500/12 to-rose-500/12 flex items-center justify-between gap-3 border-t border-amber-500/25 bg-gradient-to-r via-orange-500/10 px-3 py-2.5">
        <div className="flex items-center gap-1.5 text-amber-900 dark:text-amber-200">
          <Wallet
            className="h-3.5 w-3.5 shrink-0 text-orange-600 dark:text-amber-400"
            aria-hidden="true"
          />
          <span className="text-xs font-bold">ค่าใช้จ่ายรวม</span>
        </div>

        <span className="text-sm font-extrabold tabular-nums text-orange-700 dark:text-amber-300">
          {formatMoney(item.priceOil)} บาท
        </span>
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
            <div className="flex items-center gap-2.5">
              <div className="bg-muted h-9 w-9 rounded-xl" />
              <div className="space-y-1.5">
                <div className="bg-muted h-3.5 w-28 rounded" />
                <div className="bg-muted h-3 w-16 rounded" />
              </div>
            </div>
          </td>
          <td className={tdClass}>
            <div className="bg-muted/70 h-20 w-full rounded-xl" />
          </td>
          <td className={tdClass}>
            <div className="bg-muted/70 h-24 w-full rounded-xl" />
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
          <div className="bg-muted/70 h-24 rounded-xl" />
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
        ไม่พบข้อมูลการเติมน้ำมัน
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

function getCarDisplayName(item: OilRecordItem): string {
  return (
    item.carName?.trim() ||
    [item.carBrand, item.carBrandSub].filter(Boolean).join(' ').trim() ||
    'ไม่ระบุข้อมูลรถ'
  );
}

function formatNumber(value?: number | null) {
  return new Intl.NumberFormat('th-TH', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(value ?? 0));
}

function formatMoney(value?: number | null) {
  return new Intl.NumberFormat('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value ?? 0));
}

function normalizeOilDate(value?: string | null) {
  if (!value) return '';

  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return '';

  return `${match[1]}-${match[2]}-${match[3]}`;
}

function formatThaiDateTime(value?: string | null) {
  if (!value) return '-';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';

  return new Intl.DateTimeFormat('th-TH', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

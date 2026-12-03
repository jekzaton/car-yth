'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  Building2,
  CalendarDays,
  CarFront,
  Clock3,
  Gauge,
  Loader2,
  MapPin,
  Route,
  Sparkles,
  UserRound,
  UsersRound,
} from 'lucide-react';

import UsageHeader from './UsageHeader';
import UsageTable from './UsageTable';
import { Modal } from '@/components/ui/modal';
import type { CarUsageItem } from '@/types/carUsageType';
import { normalizeBookingDate, toDateTimeLocal } from '@/utils/formatters';
import api from '@/lib/axios';

type UsageRecordItem = CarUsageItem & {
  carName?: string | null;
  carBrandName?: string | null;
};

type ListUsageProps = {
  onCreateUsage?: (item: UsageRecordItem) => void;
  onEdit?: (item: UsageRecordItem) => void;
  onDelete?: (item: UsageRecordItem) => void;
};

export default function ListUsage({}: ListUsageProps) {
  const [search, setSearch] = useState('');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [data, setData] = useState<UsageRecordItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [dateGo, setDateGo] = useState('');
  const [dateBack, setDateBack] = useState('');

  const [kmGo, setKmGo] = useState('');
  const [kmBack, setKmBack] = useState('');

  const [saving, setSaving] = useState(false);
  const [selectedUsage, setSelectedUsage] = useState<UsageRecordItem | null>(
    null,
  );

  const [usageModalOpen, setUsageModalOpen] = useState(false);
  const [usageMode, setUsageMode] = useState<'create' | 'edit'>('create');

  const fetchUsage = useCallback(async (silent = false) => {
    try {
      if (!silent) {
        setIsLoading(true);
      }

      const response = await api.get('/api/car-usage', {
        params: {
          _t: Date.now(),
        },
        headers: {
          'Cache-Control': 'no-cache',
          Pragma: 'no-cache',
        },
      });

      const items: UsageRecordItem[] = Array.isArray(response.data?.data)
        ? response.data.data
        : [];

      setData(items);
    } catch (error) {
      console.error('โหลดข้อมูลการใช้งานรถไม่สำเร็จ:', error);
      if (!silent) {
        setData([]);
      }
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void fetchUsage(false);
  }, [fetchUsage]);

  useEffect(() => {
    const handleFocus = () => {
      void fetchUsage(true);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void fetchUsage(true);
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [fetchUsage]);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return data.filter((item) => {
      const searchableValues = [
        item.bookingId,
        item.carCode,
        item.carName,
        item.carBrand,
        item.carBrandName,
        item.carBrandSub,
        item.licensePlate,
        item.userName,
        item.userCode,
        item.driverName,
        item.driverCode,
        item.departmentName,
        item.subject,
        item.destination,
      ];

      const matchSearch =
        !keyword ||
        searchableValues.some((value) =>
          String(value ?? '')
            .toLowerCase()
            .includes(keyword),
        );

      const bookingStartDate = normalizeBookingDate(item.startDate);
      const bookingEndDate = normalizeBookingDate(item.endDate);

      let matchDate = true;

      if (filterStartDate && filterEndDate) {
        matchDate =
          bookingStartDate <= filterEndDate &&
          bookingEndDate >= filterStartDate;
      } else if (filterStartDate) {
        matchDate = bookingEndDate >= filterStartDate;
      } else if (filterEndDate) {
        matchDate = bookingStartDate <= filterEndDate;
      }

      return matchSearch && matchDate;
    });
  }, [data, search, filterStartDate, filterEndDate]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return filtered.slice(start, start + rowsPerPage);
  }, [filtered, currentPage, rowsPerPage]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const handleCreateUsage = (item: UsageRecordItem) => {
    setUsageMode('create');
    setSelectedUsage(item);

    const normalizedStart = normalizeBookingDate(item.startDate);
    const normalizedEnd = normalizeBookingDate(item.endDate);

    setDateGo(
      normalizedStart
        ? `${normalizedStart}T${String(item.startTime ?? '').slice(0, 5)}`
        : '',
    );
    setDateBack(
      normalizedEnd
        ? `${normalizedEnd}T${String(item.endTime ?? '').slice(0, 5)}`
        : '',
    );

    setKmGo('');
    setKmBack('');
    setUsageModalOpen(true);
  };

  const handleEditUsage = (item: UsageRecordItem) => {
    if (!item.usageId) {
      toast.error('ไม่พบข้อมูลการใช้งานรถ');
      return;
    }

    setUsageMode('edit');
    setSelectedUsage(item);

    setDateGo(toDateTimeLocal(item.dateGo));
    setDateBack(toDateTimeLocal(item.dateBack));

    setKmGo(item.kmGo != null ? String(item.kmGo) : '');
    setKmBack(item.kmBack != null ? String(item.kmBack) : '');

    setUsageModalOpen(true);
  };

  const handleSaveUsage = async () => {
    if (!selectedUsage) return;

    const startKm = Number(kmGo);
    const endKm = Number(kmBack);

    if (!dateGo || !getDatePart(dateGo) || !getTimePart(dateGo)) {
      toast.error('กรุณาระบุวันและเวลาเดินทางให้ครบถ้วน');
      return;
    }

    if (!dateBack || !getDatePart(dateBack) || !getTimePart(dateBack)) {
      toast.error('กรุณาระบุวันและเวลากลับให้ครบถ้วน');
      return;
    }

    if (kmGo === '' || !Number.isFinite(startKm) || startKm < 0) {
      toast.error('กรุณาระบุเลขไมล์เริ่ม');
      return;
    }

    if (kmBack === '' || !Number.isFinite(endKm) || endKm < 0) {
      toast.error('กรุณาระบุเลขไมล์กลับ');
      return;
    }

    if (endKm < startKm) {
      toast.error('เลขไมล์กลับต้องไม่น้อยกว่าเลขไมล์เริ่ม');
      return;
    }

    try {
      setSaving(true);

      if (usageMode === 'create') {
        await api.post('/api/car-usage', {
          bookingId: selectedUsage.bookingId,
          dateGo,
          dateBack,
          kmGo: startKm,
          kmBack: endKm,
        });
      } else {
        if (!selectedUsage.usageId) {
          toast.error('ไม่พบรหัสข้อมูลการใช้งานรถ');
          return;
        }

        await api.put(`/api/car-usage/${selectedUsage.usageId}`, {
          dateGo,
          dateBack,
          kmGo: startKm,
          kmBack: endKm,
        });
      }

      toast.success(
        usageMode === 'create'
          ? 'บันทึกข้อมูลการใช้งานรถเรียบร้อยแล้ว'
          : 'แก้ไขข้อมูลการใช้งานรถเรียบร้อยแล้ว',
      );

      setUsageModalOpen(false);
      setSelectedUsage(null);

      await fetchUsage(true);
    } catch (error) {
      console.error('บันทึก car usage ไม่สำเร็จ:', error);

      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            'ไม่สามารถบันทึกข้อมูลการใช้งานรถได้',
        );
      } else {
        toast.error('ไม่สามารถบันทึกข้อมูลการใช้งานรถได้');
      }
    } finally {
      setSaving(false);
    }
  };

  const selectedCarTitle = selectedUsage
    ? selectedUsage.carName?.trim() ||
      [selectedUsage.carBrand, selectedUsage.carBrandSub]
        .filter(Boolean)
        .join(' ')
        .trim() ||
      'ไม่ระบุข้อมูลรถ'
    : '';

  const calculatedDistance = Math.max(
    0,
    Number(kmBack || 0) - Number(kmGo || 0),
  );

  const goTimeOptions = useMemo(
    () => buildTimeOptionsWithFallback(getTimePart(dateGo)),
    [dateGo],
  );

  const backTimeOptions = useMemo(
    () => buildTimeOptionsWithFallback(getTimePart(dateBack)),
    [dateBack],
  );

  return (
    <div className="space-y-5">
      {/* ================= HEADER ================= */}
      <UsageHeader
        search={search}
        total={filtered.length}
        startDate={filterStartDate}
        endDate={filterEndDate}
        onSearchChange={(value) => {
          setSearch(value);
          setCurrentPage(1);
        }}
        onStartDateChange={(value) => {
          setFilterStartDate(value);
          setCurrentPage(1);
        }}
        onEndDateChange={(value) => {
          setFilterEndDate(value);
          setCurrentPage(1);
        }}
        onClearDate={() => {
          setSearch('');
          setFilterStartDate('');
          setFilterEndDate('');
          setCurrentPage(1);
        }}
      />

      {/* ================= TABLE ================= */}
      <UsageTable
        data={paginatedData}
        isLoading={isLoading}
        currentPage={currentPage}
        rowsPerPage={rowsPerPage}
        totalPages={totalPages}
        totalItems={filtered.length}
        onPageChange={setCurrentPage}
        onRowsPerPageChange={(value) => {
          setRowsPerPage(value);
          setCurrentPage(1);
        }}
        onCreateUsage={handleCreateUsage}
        onEdit={handleEditUsage}
        onDelete={(item) => {
          console.log('delete:', item);
        }}
      />

      {/* ================= USAGE CREATE / EDIT MODAL ================= */}
      <Modal
        isOpen={usageModalOpen}
        onClose={() => {
          if (saving) return;
          setUsageModalOpen(false);
          setSelectedUsage(null);
        }}
        className="max-w-2xl overflow-hidden p-0"
      >
        <div className="relative">
          {/* TOP GRADIENT ACCENT BAR */}
          <div
            aria-hidden="true"
            className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500"
          />

          <div className="p-5 sm:p-6">
            {/* MODAL TITLE */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 text-white shadow-md shadow-emerald-500/20">
                <Route className="h-5 w-5" aria-hidden="true" />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-foreground text-base font-extrabold tracking-tight sm:text-lg">
                    {usageMode === 'create'
                      ? 'ลงรายละเอียดการใช้งานรถ'
                      : 'แก้ไขรายละเอียดการใช้งานรถ'}
                  </h3>

                  {selectedUsage && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      ใบจอง #{selectedUsage.bookingId}
                    </span>
                  )}
                </div>

                <p className="text-muted-foreground text-xs">
                  บันทึกวันเวลาเดินทางจริงและเลขไมล์ไป-กลับเพื่อสรุประยะทาง
                </p>
              </div>
            </div>

            {selectedUsage && (
              <div className="border-border/80 bg-card shadow-2xs mt-4 overflow-hidden rounded-2xl border">
                {/* ================= CAR SUMMARY HEADER ================= */}
                <div className="border-border/70 relative overflow-hidden border-b bg-gradient-to-r from-emerald-500/[0.08] via-teal-500/[0.04] to-cyan-500/[0.06] p-4">
                  <div className="relative flex flex-wrap items-center justify-between gap-3">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm shadow-emerald-500/25">
                        <CarFront className="h-5 w-5" aria-hidden="true" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-foreground truncate text-sm font-extrabold sm:text-base">
                            {selectedCarTitle}
                          </h4>

                          {selectedUsage.carCode && (
                            <span className="inline-flex shrink-0 items-center rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold tabular-nums text-emerald-700 ring-1 ring-inset ring-emerald-500/25 dark:text-emerald-300">
                              {selectedUsage.carCode}
                            </span>
                          )}
                        </div>

                        <p className="text-muted-foreground mt-0.5 truncate text-xs">
                          {selectedUsage.subject || 'ไม่ระบุภารกิจการเดินทาง'}
                        </p>
                      </div>
                    </div>

                    {/* LICENSE PLATE BADGE */}
                    <div className="shadow-2xs shrink-0 rounded-xl border border-slate-300/90 bg-gradient-to-b from-white to-slate-100 px-3 py-1.5 text-center dark:border-slate-700 dark:from-slate-800 dark:to-slate-900">
                      <p className="text-muted-foreground text-[9px] font-semibold">
                        ทะเบียนรถ
                      </p>
                      <p className="mt-0.5 whitespace-nowrap text-xs font-extrabold tabular-nums text-slate-900 dark:text-white">
                        {selectedUsage.licensePlate || '-'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* ================= BOOKING METADATA GRID ================= */}
                <div className="divide-border/60 grid divide-y sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                  {/* LEFT COLUMN */}
                  <div className="divide-border/60 divide-y">
                    {/* BOOKER */}
                    <div className="flex items-start gap-3 p-3.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-500/15 text-teal-700 dark:text-teal-300">
                        <UserRound className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-muted-foreground text-[10px] font-semibold">
                          ผู้ขอใช้รถ
                        </p>
                        <p className="text-foreground mt-0.5 truncate text-xs font-bold">
                          {selectedUsage.userName || '-'}
                        </p>
                        {selectedUsage.userCode && (
                          <p className="text-muted-foreground text-[10px] tabular-nums">
                            รหัส {selectedUsage.userCode}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* DEPARTMENT */}
                    <div className="flex items-start gap-3 p-3.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-700 dark:text-cyan-300">
                        <Building2 className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-muted-foreground text-[10px] font-semibold">
                          หน่วยงานที่จอง
                        </p>
                        <p className="text-foreground mt-0.5 line-clamp-1 text-xs font-bold">
                          {selectedUsage.departmentName || '-'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT COLUMN */}
                  <div className="divide-border/60 divide-y">
                    {/* DRIVER */}
                    <div className="flex items-start gap-3 p-3.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                        <UsersRound className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-muted-foreground text-[10px] font-semibold">
                          พนักงานขับรถ
                        </p>
                        <p className="text-foreground mt-0.5 truncate text-xs font-bold">
                          {selectedUsage.driverName || '-'}
                        </p>
                        {selectedUsage.driverCode && (
                          <p className="text-muted-foreground text-[10px] tabular-nums">
                            รหัส {selectedUsage.driverCode}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* DESTINATION */}
                    <div className="flex items-start gap-3 p-3.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400">
                        <MapPin className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-muted-foreground text-[10px] font-semibold">
                          สถานที่ / จุดหมาย
                        </p>
                        <p className="text-foreground mt-0.5 line-clamp-1 text-xs font-bold">
                          {selectedUsage.destination || '-'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ================= FORM: DATE / TIME & MILEAGE ================= */}
            <div className="mt-5 space-y-4">
              {/* DATE & TIME BOXES */}
              <div className="grid gap-3.5 sm:grid-cols-2">
                {/* START TRAVEL CARD */}
                <div className="rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/[0.06] to-transparent p-3.5">
                  <p className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                    ขาไป (ออกเดินทางจริง)
                  </p>

                  <div className="grid grid-cols-[1.3fr_0.9fr] gap-2">
                    <div>
                      <label className="text-muted-foreground mb-1 block text-[11px] font-medium">
                        วันที่ออกเดินทาง
                      </label>
                      <input
                        type="date"
                        value={getDatePart(dateGo)}
                        onChange={(e) =>
                          setDateGo(
                            mergeDateTime(dateGo, 'date', e.target.value),
                          )
                        }
                        className="border-border bg-background text-foreground shadow-2xs h-10 w-full rounded-xl border px-2.5 text-xs font-semibold tabular-nums outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>

                    <div>
                      <label className="text-muted-foreground mb-1 block text-[11px] font-medium">
                        เวลา
                      </label>
                      <select
                        value={getTimePart(dateGo)}
                        onChange={(e) =>
                          setDateGo(
                            mergeDateTime(dateGo, 'time', e.target.value),
                          )
                        }
                        className="border-border bg-background text-foreground shadow-2xs h-10 w-full rounded-xl border px-2 text-xs font-semibold tabular-nums outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                      >
                        <option value="">--:--</option>
                        {goTimeOptions.map((time) => (
                          <option key={time} value={time}>
                            {time} น.
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* RETURN TRAVEL CARD */}
                <div className="rounded-2xl border border-teal-500/20 bg-gradient-to-br from-teal-500/[0.06] to-transparent p-3.5">
                  <p className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-teal-700 dark:text-teal-300">
                    <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                    ขากลับ (กลับถึงโรงพยาบาล)
                  </p>

                  <div className="grid grid-cols-[1.3fr_0.9fr] gap-2">
                    <div>
                      <label className="text-muted-foreground mb-1 block text-[11px] font-medium">
                        วันที่กลับ
                      </label>
                      <input
                        type="date"
                        value={getDatePart(dateBack)}
                        min={getDatePart(dateGo) || undefined}
                        onChange={(e) =>
                          setDateBack(
                            mergeDateTime(dateBack, 'date', e.target.value),
                          )
                        }
                        className="border-border bg-background text-foreground shadow-2xs h-10 w-full rounded-xl border px-2.5 text-xs font-semibold tabular-nums outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                      />
                    </div>

                    <div>
                      <label className="text-muted-foreground mb-1 block text-[11px] font-medium">
                        เวลา
                      </label>
                      <select
                        value={getTimePart(dateBack)}
                        onChange={(e) =>
                          setDateBack(
                            mergeDateTime(dateBack, 'time', e.target.value),
                          )
                        }
                        className="border-border bg-background text-foreground shadow-2xs h-10 w-full rounded-xl border px-2 text-xs font-semibold tabular-nums outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                      >
                        <option value="">--:--</option>
                        {backTimeOptions.map((time) => (
                          <option key={time} value={time}>
                            {time} น.
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* MILEAGE INPUTS */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="usage-km-go"
                    className="text-foreground mb-1.5 flex items-center gap-1.5 text-xs font-semibold"
                  >
                    <Gauge
                      className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                    เลขไมล์เริ่มเดินทาง
                  </label>

                  <div className="relative">
                    <input
                      id="usage-km-go"
                      type="number"
                      min="0"
                      step="0.1"
                      value={kmGo}
                      onChange={(e) => setKmGo(e.target.value)}
                      placeholder="ระบุเลขไมล์ก่อนออกรถ"
                      className="border-border bg-background text-foreground shadow-2xs h-11 w-full rounded-xl border px-3.5 pr-12 text-sm font-bold tabular-nums outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                    />
                    <span className="text-muted-foreground pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold">
                      กม.
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="usage-km-back"
                    className="text-foreground mb-1.5 flex items-center gap-1.5 text-xs font-semibold"
                  >
                    <Gauge
                      className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400"
                      aria-hidden="true"
                    />
                    เลขไมล์เมื่อกลับถึง
                  </label>

                  <div className="relative">
                    <input
                      id="usage-km-back"
                      type="number"
                      min="0"
                      step="0.1"
                      value={kmBack}
                      onChange={(e) => setKmBack(e.target.value)}
                      placeholder="ระบุเลขไมล์หลังเสร็จภารกิจ"
                      className="border-border bg-background text-foreground shadow-2xs h-11 w-full rounded-xl border px-3.5 pr-12 text-sm font-bold tabular-nums outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
                    />
                    <span className="text-muted-foreground pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold">
                      กม.
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* DISTANCE SUMMARY CARD */}
            <div className="from-emerald-500/12 to-cyan-500/12 mt-4 overflow-hidden rounded-2xl border border-emerald-500/25 bg-gradient-to-r via-teal-500/10 px-4 py-3.5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                    ระยะทางรวมทั้งหมด
                  </p>
                  <p className="text-muted-foreground mt-0.5 text-[11px]">
                    คำนวณอัตโนมัติจาก (เลขไมล์กลับ - เลขไมล์เริ่ม)
                  </p>
                </div>

                <div className="text-right tabular-nums">
                  <span className="bg-gradient-to-r from-emerald-700 via-teal-700 to-cyan-700 bg-clip-text text-2xl font-extrabold tracking-tight text-transparent dark:from-emerald-300 dark:via-teal-200 dark:to-cyan-300">
                    {calculatedDistance.toLocaleString('th-TH', {
                      maximumFractionDigits: 1,
                    })}
                  </span>
                  <span className="ml-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    กม.
                  </span>
                </div>
              </div>
            </div>

            {/* MODAL FOOTER ACTIONS */}
            <div className="border-border/70 mt-5 flex items-center justify-end gap-2.5 border-t pt-4">
              <button
                type="button"
                disabled={saving}
                onClick={() => {
                  setUsageModalOpen(false);
                  setSelectedUsage(null);
                }}
                className="border-border bg-background text-muted-foreground hover:bg-muted h-10 rounded-xl border px-4 text-xs font-semibold transition disabled:opacity-50"
              >
                ยกเลิก
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={handleSaveUsage}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 px-5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 transition-all hover:from-emerald-700 hover:via-teal-700 hover:to-cyan-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving && (
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                )}
                {saving
                  ? 'กำลังบันทึก...'
                  : usageMode === 'create'
                    ? 'บันทึกข้อมูล'
                    : 'บันทึกการแก้ไข'}
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}

// ============================================================
// HELPERS
// ============================================================

const baseTimeOptions = Array.from({ length: 48 }, (_, index) => {
  const hour = Math.floor(index / 2);
  const minute = index % 2 === 0 ? '00' : '30';
  return `${String(hour).padStart(2, '0')}:${minute}`;
});

function buildTimeOptionsWithFallback(selectedTime: string): string[] {
  if (!selectedTime || baseTimeOptions.includes(selectedTime)) {
    return baseTimeOptions;
  }
  return [...baseTimeOptions, selectedTime].sort();
}

function getDatePart(value: string) {
  return value ? value.split('T')[0] : '';
}

function getTimePart(value: string) {
  return value ? value.split('T')[1]?.slice(0, 5) || '' : '';
}

function mergeDateTime(
  currentValue: string,
  type: 'date' | 'time',
  value: string,
) {
  const currentDate = getDatePart(currentValue);
  const currentTime = getTimePart(currentValue);

  if (type === 'date') {
    return value && currentTime ? `${value}T${currentTime}` : value;
  }

  return currentDate && value ? `${currentDate}T${value}` : currentDate;
}

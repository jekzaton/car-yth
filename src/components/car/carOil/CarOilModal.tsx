'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import axios from 'axios';
import {
  CalendarDays,
  CarFront,
  Droplets,
  Fuel,
  Gauge,
  LoaderCircle,
  ReceiptText,
  Save,
  Sparkles,
  UserRound,
  Wallet,
  X,
} from 'lucide-react';
import { toast } from 'react-toastify';

import type { CarOilItem } from '@/types/carOilType';
import type { CarItem } from '@/types/carType';
import { getTodayLocal } from '@/types/dateType';
import { formatPriceInput } from '@/utils/formatNumber';
import SearchableSelect, {
  type SearchableSelectOption,
} from '@/components/common/SearchableSelect';
import api from '@/lib/axios';

// =========================================================
// TYPES
// =========================================================

type DriverItem = {
  id: number;
  userCode?: string | null;
  fullName: string;
  status?: 'active' | 'inactive';
};

type OilBrandItem = {
  id: number;
  oilName: string;
};

type CarOilModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => Promise<void> | void;
  editingItem?: CarOilItem | null;
};

type CarOilForm = {
  carCode: string;
  driverCode: string;
  dateOil: string;
  kmDetail: string;
  literOil: string;
  priceOil: string;
  oilType: string;
};

const initialForm: CarOilForm = {
  carCode: '',
  driverCode: '',
  dateOil: '',
  kmDetail: '',
  literOil: '',
  priceOil: '',
  oilType: '',
};

// =========================================================
// COMPONENT
// =========================================================

export default function CarOilModal({
  isOpen,
  onClose,
  onSuccess,
  editingItem = null,
}: CarOilModalProps) {
  const [form, setForm] = useState<CarOilForm>(initialForm);

  const [cars, setCars] = useState<CarItem[]>([]);
  const [drivers, setDrivers] = useState<DriverItem[]>([]);
  const [oilBrands, setOilBrands] = useState<OilBrandItem[]>([]);

  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const isEdit = Boolean(editingItem);

  // =========================================================
  // SELECTED DATA & OPTIONS
  // =========================================================

  const selectedCar = useMemo(
    () => cars.find((item) => item.carCode === form.carCode),
    [cars, form.carCode],
  );

  const selectedDriver = useMemo(
    () => drivers.find((item) => item.userCode === form.driverCode),
    [drivers, form.driverCode],
  );

  const selectedOil = useMemo(
    () => oilBrands.find((item) => String(item.id) === form.oilType),
    [oilBrands, form.oilType],
  );

  const carOptions = useMemo<SearchableSelectOption[]>(
    () =>
      cars.map((car) => {
        const name =
          [car.carBrand, car.carBrandSub].filter(Boolean).join(' ').trim() ||
          'ไม่ระบุชื่อรถ';
        return {
          value: car.carCode,
          label: name,
          badge: car.licensePlate || undefined,
          sublabel: `รหัสรถ: ${car.carCode}`,
          keywords: [car.carCode, car.licensePlate ?? '', name],
        };
      }),
    [cars],
  );

  const driverOptions = useMemo<SearchableSelectOption[]>(
    () =>
      drivers.map((driver) => ({
        value: driver.userCode ?? '',
        label: driver.fullName,
        badge: driver.userCode || undefined,
        sublabel: driver.userCode
          ? `รหัสพนักงาน: ${driver.userCode}`
          : undefined,
        keywords: [driver.fullName, driver.userCode ?? ''],
      })),
    [drivers],
  );

  const oilOptions = useMemo<SearchableSelectOption[]>(
    () =>
      oilBrands.map((oil) => ({
        value: String(oil.id),
        label: oil.oilName,
        keywords: [oil.oilName, String(oil.id)],
      })),
    [oilBrands],
  );

  // คำนวณราคาเฉลี่ยต่อลิตรสำหรับแสดงในแถบสรุปก่อนบันทึก
  const pricePerLiter = useMemo(() => {
    const liter = Number(form.literOil);
    const price = Number(form.priceOil);
    if (!Number.isFinite(liter) || liter <= 0) return null;
    if (!Number.isFinite(price) || price <= 0) return null;
    return price / liter;
  }, [form.literOil, form.priceOil]);

  // =========================================================
  // FETCH OPTIONS
  // =========================================================

  const fetchOptions = useCallback(async () => {
    try {
      setIsLoadingOptions(true);

      const [carResponse, driverResponse, oilResponse] = await Promise.all([
        api.get('/api/cars', {
          params: { status: 'active', _t: Date.now() },
        }),
        api.get('/api/users/user-car', {
          params: { status: 'active', _t: Date.now() },
        }),
        api.get('/api/cars/oil-brand', {
          params: { _t: Date.now() },
        }),
      ]);

      // CARS
      const carData = Array.isArray(carResponse.data?.data)
        ? carResponse.data.data
        : Array.isArray(carResponse.data)
          ? carResponse.data
          : [];

      const mappedCars: CarItem[] = carData.map(
        (item: {
          id: number;
          carCode?: string;
          car_code?: string;
          carBrandSub?: string | null;
          car_brand_sub?: string | null;
          carBrand?: string | null;
          car_brand?: string | null;
          licensePlate?: string | null;
          license_plate?: string | null;
          status?: 'active' | 'inactive';
        }) => ({
          id: item.id,
          carCode: item.carCode ?? item.car_code ?? '',
          carBrandSub: item.carBrandSub ?? item.car_brand_sub ?? null,
          carBrand: item.carBrand ?? item.car_brand ?? null,
          licensePlate: item.licensePlate ?? item.license_plate ?? null,
          status: item.status,
        }),
      );

      setCars(
        mappedCars.filter(
          (item) => item.carCode && (!item.status || item.status === 'active'),
        ),
      );

      // DRIVERS
      const driverData = Array.isArray(driverResponse.data?.data)
        ? driverResponse.data.data
        : Array.isArray(driverResponse.data)
          ? driverResponse.data
          : [];

      const mappedDrivers: DriverItem[] = driverData
        .map(
          (item: {
            id: number;
            userCode?: string | null;
            user_code?: string | null;
            fullName?: string;
            full_name?: string;
            prefix?: string;
            firstName?: string;
            first_name?: string;
            lastName?: string;
            last_name?: string;
            status?: 'active' | 'inactive';
          }) => {
            const prefix = item.prefix ?? '';
            const firstName = item.firstName ?? item.first_name ?? '';
            const lastName = item.lastName ?? item.last_name ?? '';
            const fallbackName = `${prefix}${firstName} ${lastName}`.trim();

            return {
              id: item.id,
              userCode: item.userCode ?? item.user_code ?? null,
              fullName: item.fullName ?? item.full_name ?? fallbackName ?? '',
              status: item.status,
            };
          },
        )
        .filter(
          (item: DriverItem) =>
            item.userCode && (!item.status || item.status === 'active'),
        );

      setDrivers(mappedDrivers);

      // OIL BRANDS
      const oilData = Array.isArray(oilResponse.data?.data)
        ? oilResponse.data.data
        : [];

      const mappedOilBrands: OilBrandItem[] = oilData.map(
        (item: { id: number; oilName?: string; oil_name?: string }) => ({
          id: Number(item.id),
          oilName: item.oilName ?? item.oil_name ?? '',
        }),
      );

      setOilBrands(mappedOilBrands.filter((item) => item.id && item.oilName));
    } catch (error) {
      console.error('Fetch car oil options error:', error);
      toast.error('ไม่สามารถโหลดข้อมูลสำหรับบันทึกการเติมน้ำมันได้');
    } finally {
      setIsLoadingOptions(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    void fetchOptions();
  }, [isOpen, fetchOptions]);

  useEffect(() => {
    if (!isOpen) return;

    if (editingItem) {
      setForm({
        carCode: editingItem.carCode ?? '',
        driverCode: editingItem.driverCode ?? '',
        dateOil: toDateTimeLocal(editingItem.dateOil),
        kmDetail: String(editingItem.kmDetail ?? ''),
        literOil: String(editingItem.literOil ?? ''),
        priceOil: String(editingItem.priceOil ?? ''),
        oilType: String(editingItem.oilTypeId ?? ''),
      });
      return;
    }

    setForm({
      ...initialForm,
      dateOil: getCurrentDateTimeLocal(),
    });
  }, [isOpen, editingItem]);

  const updateForm = (field: keyof CarOilForm, value: string) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleClose = () => {
    if (isSaving) return;
    setForm(initialForm);
    onClose();
  };

  const handleSave = async () => {
    if (!form.carCode) {
      toast.warning('กรุณาเลือกรถยนต์');
      return;
    }

    if (!form.driverCode) {
      toast.warning('กรุณาเลือกคนขับรถ');
      return;
    }

    if (!form.dateOil) {
      toast.warning('กรุณาระบุวันที่เติมน้ำมัน');
      return;
    }

    if (!form.oilType) {
      toast.warning('กรุณาเลือกประเภทน้ำมัน');
      return;
    }

    const kmDetail = Number(form.kmDetail);
    const literOil = Number(form.literOil);
    const priceOil = Number(form.priceOil);
    const oilType = Number(form.oilType);

    if (!Number.isFinite(kmDetail) || kmDetail < 0) {
      toast.warning('กรุณาระบุเลขไมล์ให้ถูกต้อง');
      return;
    }

    if (!Number.isFinite(literOil) || literOil <= 0) {
      toast.warning('กรุณาระบุจำนวนลิตรให้มากกว่า 0');
      return;
    }

    if (!Number.isFinite(priceOil) || priceOil <= 0) {
      toast.warning('กรุณาระบุจำนวนเงินให้มากกว่า 0');
      return;
    }

    if (!Number.isInteger(oilType) || oilType <= 0) {
      toast.warning('ประเภทน้ำมันไม่ถูกต้อง');
      return;
    }

    const payload = {
      carCode: form.carCode,
      cUCode: form.driverCode,
      dateOil: form.dateOil,
      kmDetail,
      literOil,
      priceOil,
      oilType,
    };

    try {
      setIsSaving(true);

      if (editingItem) {
        await api.patch(`/api/cars/car-oil/${editingItem.id}`, payload);
        toast.success('แก้ไขข้อมูลการเติมน้ำมันเรียบร้อยแล้ว');
      } else {
        await api.post('/api/cars/car-oil', payload);
        toast.success('บันทึกข้อมูลการเติมน้ำมันเรียบร้อยแล้ว');
      }

      setForm(initialForm);
      await onSuccess();
      onClose();
    } catch (error) {
      console.error('Save car oil error:', error);

      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            (isEdit
              ? 'ไม่สามารถแก้ไขข้อมูลการเติมน้ำมันได้'
              : 'ไม่สามารถบันทึกข้อมูลการเติมน้ำมันได้'),
        );
        return;
      }

      toast.error('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  const carSummaryLabel = selectedCar
    ? `${[selectedCar.carBrand, selectedCar.carBrandSub].filter(Boolean).join(' ')}${
        selectedCar.licensePlate ? ` (${selectedCar.licensePlate})` : ''
      }`
    : 'ยังไม่เลือกรถ';

  return (
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <div className="border-border/80 bg-card text-card-foreground flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border shadow-2xl">
        {/* TOP GRADIENT ACCENT BAR */}
        <div
          aria-hidden="true"
          className="h-1.5 w-full shrink-0 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500"
        />

        {/* =====================================================
            HEADER
        ===================================================== */}
        <div className="border-border/80 relative shrink-0 overflow-hidden border-b bg-gradient-to-r from-amber-500/[0.08] via-orange-500/[0.04] to-transparent px-5 py-4 sm:px-6 sm:py-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-amber-500/15 blur-3xl"
          />

          <div className="relative flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 text-white shadow-lg shadow-orange-500/25 ring-1 ring-inset ring-white/25">
                <Fuel className="h-5 w-5" aria-hidden="true" />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="bg-gradient-to-r from-slate-900 via-amber-950 to-orange-900 bg-clip-text text-base font-extrabold tracking-tight text-transparent sm:text-lg dark:from-white dark:via-amber-100 dark:to-orange-200">
                    {isEdit ? 'แก้ไขข้อมูลเติมน้ำมัน' : 'เพิ่มข้อมูลเติมน้ำมัน'}
                  </h2>

                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-200">
                    <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                    {isEdit ? 'โหมดแก้ไข' : 'บันทึกรายการใหม่'}
                  </span>
                </div>

                <p className="text-muted-foreground mt-0.5 text-xs">
                  บันทึกข้อมูลรถ พนักงานขับรถ เลขไมล์ ปริมาณ และยอดค่าใช้จ่าย
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              disabled={isSaving}
              aria-label="ปิดหน้าต่าง"
              className="border-border bg-background text-muted-foreground flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition hover:border-rose-500/35 hover:bg-rose-500/10 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* =====================================================
            BODY
        ===================================================== */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6">
          {isLoadingOptions ? (
            <div className="flex min-h-80 flex-col items-center justify-center">
              <LoaderCircle className="h-8 w-8 animate-spin text-amber-500" />
              <p className="text-muted-foreground mt-3 text-sm font-medium">
                กำลังโหลดข้อมูลรถยนต์และคนขับ...
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* =================================================
                  SECTION 1: VEHICLE & DRIVER
              ================================================= */}
              <Section
                icon={<CarFront className="h-4 w-4" />}
                title="ข้อมูลรถยนต์และพนักงานขับรถ"
                description="พิมพ์ชื่อรถ ทะเบียน รหัสรถ หรือชื่อคนขับเพื่อค้นหาและเลือก"
              >
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Field label="รถยนต์" required>
                    <SearchableSelect
                      value={form.carCode}
                      options={carOptions}
                      theme="amber"
                      placeholder="เลือกรถยนต์..."
                      searchPlaceholder="พิมพ์ชื่อรถ, ทะเบียน หรือรหัสรถ..."
                      emptyText="ไม่พบรถยนต์ที่ค้นหา"
                      icon={<CarFront className="h-4 w-4 text-orange-500" />}
                      onChange={(val) => updateForm('carCode', val)}
                    />
                  </Field>

                  <Field label="พนักงานขับรถ" required>
                    <SearchableSelect
                      value={form.driverCode}
                      options={driverOptions}
                      theme="amber"
                      placeholder="เลือกพนักงานขับรถ..."
                      searchPlaceholder="พิมพ์ชื่อ-นามสกุล หรือรหัสพนักงาน..."
                      emptyText="ไม่พบพนักงานขับรถที่ค้นหา"
                      icon={<UserRound className="h-4 w-4 text-amber-500" />}
                      onChange={(val) => updateForm('driverCode', val)}
                    />
                  </Field>
                </div>

                {/* SELECTED PREVIEW BADGES */}
                {(selectedCar || selectedDriver) && (
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {selectedCar && (
                      <div className="rounded-xl border border-orange-500/20 bg-gradient-to-r from-orange-500/10 via-amber-500/5 to-transparent p-3">
                        <div className="flex items-start gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-500/15 text-orange-600 dark:text-orange-300">
                            <CarFront className="h-4 w-4" aria-hidden="true" />
                          </div>

                          <div className="min-w-0">
                            <p className="text-foreground truncate text-xs font-bold">
                              {[selectedCar.carBrand, selectedCar.carBrandSub]
                                .filter(Boolean)
                                .join(' ') || '-'}
                            </p>

                            <p className="text-muted-foreground mt-0.5 text-[11px] tabular-nums">
                              รหัส {selectedCar.carCode || '-'} · ทะเบียน{' '}
                              <span className="text-foreground font-semibold">
                                {selectedCar.licensePlate || '-'}
                              </span>
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {selectedDriver && (
                      <div className="rounded-xl border border-amber-500/20 bg-gradient-to-r from-amber-500/10 via-yellow-500/5 to-transparent p-3">
                        <div className="flex items-start gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300">
                            <UserRound className="h-4 w-4" aria-hidden="true" />
                          </div>

                          <div className="min-w-0">
                            <p className="text-foreground truncate text-xs font-bold">
                              {selectedDriver.fullName}
                            </p>

                            <p className="text-muted-foreground mt-0.5 text-[11px] tabular-nums">
                              รหัสพนักงาน {selectedDriver.userCode || '-'}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </Section>

              {/* =================================================
                  SECTION 2: OIL DETAILS
              ================================================= */}
              <Section
                icon={<Fuel className="h-4 w-4" />}
                title="รายละเอียดการเติมน้ำมัน"
                description="ระบุวันเวลา เลขไมล์ ชนิดน้ำมัน ปริมาณลิตร และยอดเงิน"
              >
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Field label="วันที่ / เวลาเติมน้ำมัน" required>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[1.35fr_0.65fr]">
                      {/* DATE */}
                      <div className="relative">
                        <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-500" />

                        <input
                          type="date"
                          value={form.dateOil ? form.dateOil.split('T')[0] : ''}
                          onChange={(event) => {
                            const date = event.target.value;
                            const time = form.dateOil?.includes('T')
                              ? form.dateOil.split('T')[1]?.slice(0, 5) ||
                                '08:00'
                              : '08:00';

                            updateForm(
                              'dateOil',
                              date ? `${date}T${time}` : '',
                            );
                          }}
                          className={`${inputClass} pl-10 tabular-nums`}
                        />
                      </div>

                      {/* TIME */}
                      <div className="border-border bg-background shadow-2xs flex h-11 items-center overflow-hidden rounded-xl border transition-all focus-within:border-amber-500 focus-within:ring-4 focus-within:ring-amber-500/10 hover:border-amber-400/60">
                        <select
                          aria-label="ชั่วโมง"
                          value={
                            form.dateOil?.includes('T')
                              ? form.dateOil.split('T')[1]?.slice(0, 2) || ''
                              : ''
                          }
                          onChange={(event) => {
                            const hour = event.target.value;
                            const date = form.dateOil?.includes('T')
                              ? form.dateOil.split('T')[0]
                              : getTodayLocal();
                            const minute = form.dateOil?.includes('T')
                              ? form.dateOil.split('T')[1]?.slice(3, 5) || '00'
                              : '00';

                            updateForm('dateOil', `${date}T${hour}:${minute}`);
                          }}
                          className="text-foreground h-full flex-1 cursor-pointer appearance-none bg-transparent px-2 text-center text-sm font-bold tabular-nums outline-none"
                        >
                          {Array.from({ length: 24 }, (_, index) => {
                            const hour = String(index).padStart(2, '0');
                            return (
                              <option key={hour} value={hour}>
                                {hour}
                              </option>
                            );
                          })}
                        </select>

                        <span className="text-muted-foreground text-sm font-bold">
                          :
                        </span>

                        <select
                          aria-label="นาที"
                          value={
                            form.dateOil?.includes('T')
                              ? form.dateOil.split('T')[1]?.slice(3, 5) || ''
                              : ''
                          }
                          onChange={(event) => {
                            const minute = event.target.value;
                            const date = form.dateOil?.includes('T')
                              ? form.dateOil.split('T')[0]
                              : getTodayLocal();
                            const hour = form.dateOil?.includes('T')
                              ? form.dateOil.split('T')[1]?.slice(0, 2) || '00'
                              : '00';

                            updateForm('dateOil', `${date}T${hour}:${minute}`);
                          }}
                          className="text-foreground h-full flex-1 cursor-pointer appearance-none bg-transparent px-2 text-center text-sm font-bold tabular-nums outline-none"
                        >
                          {Array.from({ length: 60 }, (_, index) => {
                            const minute = String(index).padStart(2, '0');
                            return (
                              <option key={minute} value={minute}>
                                {minute}
                              </option>
                            );
                          })}
                        </select>

                        <span className="text-muted-foreground mr-2.5 text-[10px] font-semibold">
                          น.
                        </span>
                      </div>
                    </div>
                  </Field>

                  <Field label="เลขไมล์ปัจจุบัน" required>
                    <div className="relative">
                      <Gauge className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-orange-500" />

                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        value={form.kmDetail}
                        onChange={(event) =>
                          updateForm('kmDetail', event.target.value)
                        }
                        placeholder="เช่น 12500"
                        className={`${inputClass} pl-10 pr-12 tabular-nums`}
                      />

                      <span className="text-muted-foreground pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold">
                        กม.
                      </span>
                    </div>
                  </Field>

                  <Field label="ประเภทน้ำมัน" required>
                    <SearchableSelect
                      value={form.oilType}
                      options={oilOptions}
                      theme="amber"
                      placeholder="เลือกประเภทน้ำมัน..."
                      searchPlaceholder="พิมพ์ชื่อประเภทน้ำมัน..."
                      emptyText="ไม่พบประเภทน้ำมันที่ค้นหา"
                      icon={<Fuel className="h-4 w-4 text-amber-500" />}
                      onChange={(val) => updateForm('oilType', val)}
                    />
                  </Field>

                  <Field label="ปริมาณน้ำมัน" required>
                    <div className="relative">
                      <Droplets className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-500" />

                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.literOil}
                        onChange={(event) =>
                          updateForm('literOil', event.target.value)
                        }
                        placeholder="เช่น 35.50"
                        className={`${inputClass} pl-10 pr-12 tabular-nums`}
                      />

                      <span className="text-muted-foreground pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold">
                        ลิตร
                      </span>
                    </div>
                  </Field>

                  <div className="md:col-span-2">
                    <Field label="ค่าใช้จ่ายทั้งหมด" required>
                      <div className="relative">
                        <Wallet className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-500" />

                        <input
                          type="text"
                          inputMode="decimal"
                          value={
                            form.priceOil ? formatPriceInput(form.priceOil) : ''
                          }
                          onChange={(event) => {
                            const raw = event.target.value.replace(/,/g, '');
                            if (!/^\d*(\.\d{0,2})?$/.test(raw)) {
                              return;
                            }
                            updateForm('priceOil', raw);
                          }}
                          onBlur={() => {
                            if (!form.priceOil) return;
                            const value = Number(form.priceOil);
                            if (Number.isFinite(value)) {
                              updateForm('priceOil', value.toFixed(2));
                            }
                          }}
                          placeholder="เช่น 1,250.00"
                          className={`${inputClass} pl-10 pr-14 text-base font-bold tabular-nums`}
                        />

                        <span className="text-muted-foreground pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold">
                          บาท
                        </span>
                      </div>
                    </Field>
                  </div>
                </div>
              </Section>
            </div>
          )}
        </div>

        {/* =====================================================
            STICKY PRE-SAVE SUMMARY BAR + FOOTER ACTIONS
        ===================================================== */}
        <div className="border-border/80 bg-muted/25 shrink-0 border-t">
          {/* PRE-SAVE SUMMARY BAR (แสดงตลอดก่อนบันทึก) */}
          <div className="border-border/60 border-b bg-gradient-to-r from-amber-500/[0.08] via-orange-500/[0.05] to-rose-500/[0.06] px-5 py-3 sm:px-6">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-900 dark:text-amber-200">
                <ReceiptText
                  className="h-3.5 w-3.5 text-orange-600 dark:text-amber-400"
                  aria-hidden="true"
                />
                สรุปรายการก่อนบันทึก
              </span>

              {pricePerLiter !== null && (
                <span className="rounded-md border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold tabular-nums text-amber-800 dark:text-amber-200">
                  เฉลี่ย {formatMoney(pricePerLiter)} บาท/ลิตร
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <FooterSummaryCell label="รถ / ทะเบียน" value={carSummaryLabel} />

              <FooterSummaryCell
                label="ชนิดน้ำมัน"
                value={selectedOil?.oilName || '-'}
              />

              <FooterSummaryCell
                label="ปริมาณที่เติม"
                value={
                  form.literOil && Number(form.literOil) > 0
                    ? `${formatNumber(Number(form.literOil))} ลิตร`
                    : '0 ลิตร'
                }
              />

              <FooterSummaryCell
                label="ยอดเงินรวมสุทธิ"
                value={
                  form.priceOil && Number(form.priceOil) > 0
                    ? `${formatMoney(Number(form.priceOil))} บาท`
                    : '0.00 บาท'
                }
                highlight
              />
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex flex-col-reverse gap-2.5 px-5 py-3.5 sm:flex-row sm:justify-end sm:px-6">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSaving}
              className="border-border bg-background text-muted-foreground hover:bg-muted shadow-2xs inline-flex h-11 items-center justify-center rounded-xl border px-5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
            >
              ยกเลิก
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving || isLoadingOptions}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 px-6 text-sm font-bold text-white shadow-md shadow-orange-500/25 transition-all hover:-translate-y-0.5 hover:from-amber-600 hover:via-orange-600 hover:to-rose-600 hover:shadow-lg disabled:pointer-events-none disabled:opacity-60"
            >
              {isSaving ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  <span>กำลังบันทึก...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>{isEdit ? 'บันทึกการแก้ไข' : 'บันทึกข้อมูล'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// =========================================================
// SUB COMPONENTS & HELPERS
// =========================================================

function Field({
  label,
  required = false,
  children,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="text-foreground mb-1.5 block text-xs font-semibold">
        {label}
        {required && <span className="ml-1 text-rose-500">*</span>}
      </label>
      {children}
    </div>
  );
}

function Section({
  icon,
  title,
  description,
  children,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="border-border/80 bg-muted/15 rounded-2xl border p-4 sm:p-5">
      <div className="mb-4 flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500/15 to-orange-500/15 text-orange-600 ring-1 ring-inset ring-amber-500/25 dark:text-amber-300">
          {icon}
        </div>

        <div>
          <h3 className="text-foreground text-sm font-bold">{title}</h3>
          <p className="text-muted-foreground mt-0.5 text-[11px]">
            {description}
          </p>
        </div>
      </div>

      {children}
    </section>
  );
}

function FooterSummaryCell({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border px-3 py-2 ${
        highlight
          ? 'border-amber-500/30 bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-rose-500/10'
          : 'border-border/60 bg-background/80'
      }`}
    >
      <p className="text-muted-foreground text-[10px] font-medium">{label}</p>
      <p
        title={value}
        className={`mt-0.5 truncate text-xs font-extrabold tabular-nums ${
          highlight ? 'text-orange-700 dark:text-amber-300' : 'text-foreground'
        }`}
      >
        {value}
      </p>
    </div>
  );
}

const inputClass = `
  h-11 w-full rounded-xl
  border border-border
  bg-background
  px-3
  text-sm font-medium text-foreground
  shadow-2xs outline-none
  transition-all duration-200
  placeholder:text-muted-foreground
  hover:border-amber-400/60
  focus:border-amber-500
  focus:ring-4 focus:ring-amber-500/10
  disabled:cursor-not-allowed
  disabled:opacity-60
`;

function getCurrentDateTimeLocal() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hour}:${minute}`;
}

function toDateTimeLocal(value?: string | null) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hour}:${minute}`;
}

function formatNumber(value: number) {
  return new Intl.NumberFormat('th-TH', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
}

function formatMoney(value: number) {
  return new Intl.NumberFormat('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

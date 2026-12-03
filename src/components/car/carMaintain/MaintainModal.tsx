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
  FileText,
  LoaderCircle,
  ReceiptText,
  Save,
  Sparkles,
  UserRound,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import { toast } from 'react-toastify';

import type { CarMaintainItem } from '@/types/carMaintainType';
import type { CarItem } from '@/types/carType';
import SearchableSelect, {
  type SearchableSelectOption,
} from '@/components/common/SearchableSelect';
import api from '@/lib/axios';
import {
  getDatePart,
  getTimePart,
  mergeDateTime,
  timeOptions,
} from '@/utils/dateTime';

// =========================================================
// TYPES
// =========================================================

type UserItem = {
  userCode: string;
  fullName: string;
};

type MaintainModalProps = {
  isOpen: boolean;
  editingItem: CarMaintainItem | null;
  onClose: () => void;
  onSuccess: () => Promise<void> | void;
};

type CarApiResponse = {
  success?: boolean;
  data?: CarItem[];
};

type UserApiResponse = {
  success?: boolean;
  data?: Array<{
    userCode?: string | null;
    fullName?: string | null;
    prefix?: string | null;
    firstName?: string | null;
    lastName?: string | null;
  }>;
};

type FormState = {
  carCode: string;
  userCode: string;
  dateMaintain: string;
  detailMaintain: string;
  priceMaintain: string;
};

// =========================================================
// HELPERS
// =========================================================

function getCurrentDateTimeLocal(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = date.getMinutes() < 30 ? '00' : '30';
  return `${year}-${month}-${day}T${hour}:${minute}`;
}

function toDateTimeLocal(value: string | null | undefined): string {
  if (!value) return '';

  const raw = String(value).trim();
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})[T\s](\d{2}):(\d{2})/);

  if (!match) return '';

  return `${match[1]}-${match[2]}-${match[3]}T${match[4]}:${match[5]}`;
}

function buildInitialForm(editingItem: CarMaintainItem | null): FormState {
  if (editingItem) {
    return {
      carCode: editingItem.carCode ?? '',
      userCode: editingItem.userCode ?? '',
      dateMaintain: toDateTimeLocal(editingItem.dateMaintain),
      detailMaintain: editingItem.detailMaintain ?? '',
      priceMaintain:
        editingItem.priceMaintain !== null &&
        editingItem.priceMaintain !== undefined
          ? String(editingItem.priceMaintain)
          : '',
    };
  }

  return {
    carCode: '',
    userCode: '',
    dateMaintain: getCurrentDateTimeLocal(),
    detailMaintain: '',
    priceMaintain: '',
  };
}

function buildTimeOptionsWithFallback(selectedTime: string): string[] {
  if (!selectedTime || timeOptions.includes(selectedTime)) {
    return timeOptions;
  }
  return [...timeOptions, selectedTime].sort();
}

function formatPriceInput(value: string | number | null | undefined): string {
  if (value === '' || value === null || value === undefined) {
    return '';
  }

  const raw = String(value).replace(/,/g, '');
  const [integerPart, decimalPart] = raw.split('.');

  const formattedInteger =
    integerPart === '' ? '' : Number(integerPart).toLocaleString('en-US');

  if (raw.includes('.')) {
    return `${formattedInteger}.${decimalPart ?? ''}`;
  }

  return formattedInteger;
}

function formatMoney(value: number): string {
  if (!Number.isFinite(value)) return '0.00';

  return new Intl.NumberFormat('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

// =========================================================
// MAIN WRAPPER MODAL (ใช้ key รีเซ็ตฟอร์มโดยไม่ใช้ setState ใน useEffect)
// =========================================================

export default function MaintainModal({
  isOpen,
  editingItem,
  onClose,
  onSuccess,
}: MaintainModalProps) {
  if (!isOpen) {
    return null;
  }

  const modalKey = editingItem ? `edit-${editingItem.id}` : 'create-new';

  return (
    <MaintainModalContent
      key={modalKey}
      editingItem={editingItem}
      onClose={onClose}
      onSuccess={onSuccess}
    />
  );
}

// =========================================================
// MODAL CONTENT
// =========================================================

function MaintainModalContent({
  editingItem,
  onClose,
  onSuccess,
}: {
  editingItem: CarMaintainItem | null;
  onClose: () => void;
  onSuccess: () => Promise<void> | void;
}) {
  const isEdit = Boolean(editingItem);

  const [cars, setCars] = useState<CarItem[]>([]);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [form, setForm] = useState<FormState>(() =>
    buildInitialForm(editingItem),
  );

  const [isLoadingOptions, setIsLoadingOptions] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const loadOptions = useCallback(async () => {
    try {
      setIsLoadingOptions(true);

      const [carResponse, userResponse] = await Promise.all([
        api.get<CarApiResponse>('/api/cars', {
          params: { _t: Date.now() },
        }),
        api.get<UserApiResponse>('/api/users/user-car', {
          params: { status: 'active', _t: Date.now() },
        }),
      ]);

      setCars(
        Array.isArray(carResponse.data?.data) ? carResponse.data.data : [],
      );

      const userData = Array.isArray(userResponse.data?.data)
        ? userResponse.data.data
        : [];

      setUsers(
        userData
          .map((item) => {
            const userCode = item.userCode?.trim() ?? '';
            const fullName =
              item.fullName?.trim() ||
              [item.prefix, item.firstName, item.lastName]
                .filter(Boolean)
                .join(' ');

            return {
              userCode,
              fullName: fullName || userCode,
            };
          })
          .filter((item) => item.userCode),
      );
    } catch (error) {
      console.error('Load maintain options error:', error);
      toast.error('ไม่สามารถโหลดข้อมูลรถยนต์หรือผู้ดำเนินการได้');
    } finally {
      setIsLoadingOptions(false);
    }
  }, []);

  useEffect(() => {
    void loadOptions();
  }, [loadOptions]);

  // ESC KEY HANDLER
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSaving) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSaving, onClose]);

  const updateField = (field: keyof FormState, value: string) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  // SELECTED OBJECTS & SEARCHABLE OPTIONS
  const selectedCar = useMemo(
    () => cars.find((item) => item.carCode === form.carCode) ?? null,
    [cars, form.carCode],
  );

  const selectedUser = useMemo(
    () => users.find((item) => item.userCode === form.userCode) ?? null,
    [users, form.userCode],
  );

  const carOptions = useMemo<SearchableSelectOption[]>(
    () =>
      cars.map((car) => {
        const title =
          [car.carBrand, car.carBrandSub].filter(Boolean).join(' ').trim() ||
          'ไม่ระบุข้อมูลรถ';

        return {
          value: car.carCode,
          label: title,
          badge: car.licensePlate || undefined,
          sublabel: `รหัสรถ: ${car.carCode}`,
          keywords: [car.carCode, car.licensePlate ?? '', title],
        };
      }),
    [cars],
  );

  const userOptions = useMemo<SearchableSelectOption[]>(
    () =>
      users.map((user) => ({
        value: user.userCode,
        label: user.fullName,
        badge: user.userCode,
        sublabel: `รหัสผู้ดำเนินการ: ${user.userCode}`,
        keywords: [user.fullName, user.userCode],
      })),
    [users],
  );

  const availableTimeOptions = useMemo(
    () => buildTimeOptionsWithFallback(getTimePart(form.dateMaintain)),
    [form.dateMaintain],
  );

  // SUBMIT
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.carCode) {
      toast.warning('กรุณาเลือกรถยนต์');
      return;
    }

    if (!form.userCode) {
      toast.warning('กรุณาเลือกผู้ดำเนินการ');
      return;
    }

    if (
      !form.dateMaintain ||
      !getDatePart(form.dateMaintain) ||
      !getTimePart(form.dateMaintain)
    ) {
      toast.warning('กรุณาระบุวันที่และเวลาซ่อมบำรุงให้ครบถ้วน');
      return;
    }

    if (!form.detailMaintain.trim()) {
      toast.warning('กรุณาระบุรายละเอียดการซ่อมบำรุง');
      return;
    }

    const price = Number(form.priceMaintain);

    if (form.priceMaintain === '' || !Number.isFinite(price) || price < 0) {
      toast.warning('กรุณาระบุค่าใช้จ่ายให้ถูกต้อง');
      return;
    }

    try {
      setIsSaving(true);

      const payload = {
        carCode: form.carCode,
        userCode: form.userCode,
        dateMaintain: form.dateMaintain,
        detailMaintain: form.detailMaintain.trim(),
        priceMaintain: price,
      };

      if (editingItem) {
        await api.patch(`/api/cars/car-maintain/${editingItem.id}`, payload);
        toast.success('แก้ไขข้อมูลซ่อมบำรุงเรียบร้อยแล้ว');
      } else {
        await api.post('/api/cars/car-maintain', payload);
        toast.success('เพิ่มข้อมูลซ่อมบำรุงเรียบร้อยแล้ว');
      }

      await onSuccess();
      onClose();
    } catch (error) {
      console.error('Save maintain error:', error);

      if (axios.isAxiosError(error)) {
        const message =
          typeof error.response?.data?.message === 'string'
            ? error.response.data.message
            : null;

        toast.error(message || 'ไม่สามารถบันทึกข้อมูลได้');
        return;
      }

      toast.error('ไม่สามารถบันทึกข้อมูลได้');
    } finally {
      setIsSaving(false);
    }
  };

  const carSummaryLabel = selectedCar
    ? `${[selectedCar.carBrand, selectedCar.carBrandSub].filter(Boolean).join(' ')}${
        selectedCar.licensePlate ? ` (${selectedCar.licensePlate})` : ''
      }`
    : editingItem?.carBrand || editingItem?.carCode || 'ยังไม่เลือกรถ';

  const userSummaryLabel =
    selectedUser?.fullName ||
    editingItem?.userName ||
    editingItem?.userCode ||
    'ยังไม่เลือกผู้ดำเนินการ';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="maintain-modal-title"
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSaving) {
          onClose();
        }
      }}
    >
      <div className="border-border/80 bg-card text-card-foreground relative z-10 flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border shadow-2xl">
        {/* TOP GRADIENT ACCENT BAR */}
        <div
          aria-hidden="true"
          className="h-1.5 w-full shrink-0 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500"
        />

        {/* =====================================================
            HEADER
        ====================================================== */}
        <div className="border-border/80 relative shrink-0 overflow-hidden border-b bg-gradient-to-r from-amber-500/[0.08] via-orange-500/[0.04] to-transparent px-5 py-4 sm:px-6 sm:py-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-14 -top-14 h-40 w-40 rounded-full bg-amber-500/15 blur-3xl"
          />

          <div className="relative flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 text-white shadow-lg shadow-orange-500/25 ring-1 ring-inset ring-white/25">
                <Wrench className="h-5 w-5" aria-hidden="true" />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    id="maintain-modal-title"
                    className="bg-gradient-to-r from-slate-900 via-amber-950 to-orange-900 bg-clip-text text-base font-extrabold tracking-tight text-transparent sm:text-lg dark:from-white dark:via-amber-100 dark:to-orange-200"
                  >
                    {isEdit ? 'แก้ไขข้อมูลซ่อมบำรุง' : 'เพิ่มข้อมูลซ่อมบำรุง'}
                  </h2>

                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-200">
                    <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                    {isEdit ? 'โหมดแก้ไข' : 'รายการใหม่'}
                  </span>
                </div>

                <p className="text-muted-foreground mt-0.5 text-xs">
                  บันทึกประวัติการซ่อมบำรุง อะไหล่ และค่าใช้จ่ายของรถยนต์
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              aria-label="ปิดหน้าต่าง"
              className="border-border bg-background text-muted-foreground flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition hover:border-rose-500/35 hover:bg-rose-500/10 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* =====================================================
            FORM
        ====================================================== */}
        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          {/* SCROLLABLE BODY */}
          <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain p-5 sm:p-6">
            {isLoadingOptions ? (
              <div className="flex min-h-72 flex-col items-center justify-center">
                <LoaderCircle className="h-8 w-8 animate-spin text-amber-500" />
                <p className="text-muted-foreground mt-3 text-sm font-medium">
                  กำลังโหลดข้อมูลรถยนต์และผู้ดำเนินการ...
                </p>
              </div>
            ) : (
              <>
                {/* =================================================
                    SECTION 1: CAR & OPERATOR (SEARCHABLE DROPDOWNS)
                ================================================== */}
                <Section
                  icon={<CarFront className="h-4 w-4" />}
                  title="ข้อมูลรถยนต์และผู้ดำเนินการ"
                  description="พิมพ์ชื่อรถ ทะเบียน รหัสรถ หรือชื่อผู้ดำเนินการเพื่อค้นหาและเลือก"
                >
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Field label="รถยนต์" required>
                      <SearchableSelect
                        value={form.carCode}
                        options={carOptions}
                        theme="amber"
                        disabled={isSaving}
                        placeholder="เลือกรถยนต์..."
                        searchPlaceholder="พิมพ์ชื่อรถ, ทะเบียน หรือรหัสรถ..."
                        emptyText="ไม่พบรถยนต์ที่ค้นหา"
                        icon={<CarFront className="h-4 w-4 text-orange-500" />}
                        onChange={(value) => updateField('carCode', value)}
                      />
                    </Field>

                    <Field label="ผู้ดำเนินการ" required>
                      <SearchableSelect
                        value={form.userCode}
                        options={userOptions}
                        theme="amber"
                        disabled={isSaving}
                        placeholder="เลือกผู้ดำเนินการ..."
                        searchPlaceholder="พิมพ์ชื่อ หรือรหัสผู้ดำเนินการ..."
                        emptyText="ไม่พบผู้ดำเนินการที่ค้นหา"
                        icon={<UserRound className="h-4 w-4 text-amber-500" />}
                        onChange={(value) => updateField('userCode', value)}
                      />
                    </Field>
                  </div>

                  {/* SELECTED PREVIEW BADGES */}
                  {(selectedCar || selectedUser) && (
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {selectedCar && (
                        <div className="rounded-xl border border-orange-500/20 bg-gradient-to-r from-orange-500/10 via-amber-500/5 to-transparent p-3">
                          <div className="flex items-start gap-2.5">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-500/15 text-orange-600 dark:text-orange-300">
                              <CarFront
                                className="h-4 w-4"
                                aria-hidden="true"
                              />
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

                      {selectedUser && (
                        <div className="rounded-xl border border-amber-500/20 bg-gradient-to-r from-amber-500/10 via-yellow-500/5 to-transparent p-3">
                          <div className="flex items-start gap-2.5">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300">
                              <UserRound
                                className="h-4 w-4"
                                aria-hidden="true"
                              />
                            </div>

                            <div className="min-w-0">
                              <p className="text-foreground truncate text-xs font-bold">
                                {selectedUser.fullName}
                              </p>
                              <p className="text-muted-foreground mt-0.5 text-[11px] tabular-nums">
                                รหัสผู้ดำเนินการ {selectedUser.userCode}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </Section>

                {/* =================================================
                    SECTION 2: DATE, PRICE & MAINTENANCE DETAIL
                ================================================== */}
                <Section
                  icon={<FileText className="h-4 w-4" />}
                  title="รายละเอียดการซ่อมบำรุงและค่าใช้จ่าย"
                  description="ระบุวันเวลาที่ซ่อม ค่าใช้จ่าย และรายการอะไหล่หรือการตรวจเช็ก"
                >
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {/* DATE & TIME */}
                    <Field label="วันที่และเวลาซ่อม" required>
                      <div className="grid grid-cols-[1.35fr_0.85fr] gap-2.5">
                        <div className="relative">
                          <CalendarDays
                            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-500"
                            aria-hidden="true"
                          />
                          <input
                            type="date"
                            value={getDatePart(form.dateMaintain)}
                            onChange={(event) =>
                              updateField(
                                'dateMaintain',
                                mergeDateTime(
                                  form.dateMaintain,
                                  'date',
                                  event.target.value,
                                ),
                              )
                            }
                            disabled={isSaving}
                            className={`${inputClass} pl-10 tabular-nums`}
                          />
                        </div>

                        <select
                          aria-label="เวลาซ่อมบำรุง"
                          value={getTimePart(form.dateMaintain)}
                          onChange={(event) =>
                            updateField(
                              'dateMaintain',
                              mergeDateTime(
                                form.dateMaintain,
                                'time',
                                event.target.value,
                              ),
                            )
                          }
                          disabled={isSaving}
                          className={`${inputClass} cursor-pointer tabular-nums`}
                        >
                          <option value="">--:--</option>
                          {availableTimeOptions.map((time) => (
                            <option key={time} value={time}>
                              {time} น.
                            </option>
                          ))}
                        </select>
                      </div>
                    </Field>

                    {/* PRICE */}
                    <Field label="ค่าใช้จ่ายทั้งหมด" required>
                      <div className="border-border bg-background shadow-2xs relative flex h-11 items-center overflow-hidden rounded-xl border transition-all duration-200 focus-within:border-amber-500 focus-within:ring-4 focus-within:ring-amber-500/10 hover:border-amber-500/40">
                        <div className="ml-2.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500/15 to-orange-500/15 text-orange-600 dark:text-amber-300">
                          <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
                        </div>

                        <input
                          type="text"
                          inputMode="decimal"
                          value={formatPriceInput(form.priceMaintain)}
                          onChange={(event) => {
                            const raw = event.target.value
                              .replace(/,/g, '')
                              .trim();
                            if (/^\d*(\.\d{0,2})?$/.test(raw)) {
                              updateField('priceMaintain', raw);
                            }
                          }}
                          onBlur={() => {
                            if (!form.priceMaintain) return;
                            const value = Number(form.priceMaintain);
                            if (Number.isFinite(value)) {
                              updateField('priceMaintain', value.toFixed(2));
                            }
                          }}
                          disabled={isSaving}
                          placeholder="0.00"
                          className="text-foreground placeholder:text-muted-foreground/50 h-full min-w-0 flex-1 bg-transparent px-3 text-right text-base font-extrabold tabular-nums outline-none disabled:cursor-not-allowed disabled:opacity-60"
                        />

                        <div className="border-border/70 mr-1 flex h-6 shrink-0 items-center border-l px-2.5">
                          <span className="text-muted-foreground text-xs font-semibold">
                            บาท
                          </span>
                        </div>
                      </div>
                    </Field>

                    {/* DETAIL TEXTAREA */}
                    <div className="md:col-span-2">
                      <Field label="รายละเอียดการซ่อมบำรุง" required>
                        <textarea
                          rows={4}
                          value={form.detailMaintain}
                          onChange={(event) =>
                            updateField('detailMaintain', event.target.value)
                          }
                          disabled={isSaving}
                          placeholder="เช่น เปลี่ยนถ่ายน้ำมันเครื่อง, เปลี่ยนไส้กรองอากาศ, เปลี่ยนผ้าเบรก, ตรวจเช็กระยะ..."
                          className={`${inputClass} h-auto resize-none py-3 leading-relaxed`}
                        />

                        <div className="text-muted-foreground mt-1.5 flex items-center justify-between text-[11px]">
                          <span>ระบุรายการอะไหล่หรืออาการที่ดำเนินการซ่อม</span>
                          <span className="tabular-nums">
                            {form.detailMaintain.length} ตัวอักษร
                          </span>
                        </div>
                      </Field>
                    </div>
                  </div>
                </Section>
              </>
            )}
          </div>

          {/* =====================================================
              STICKY PRE-SAVE SUMMARY + FOOTER ACTIONS
          ====================================================== */}
          <div className="border-border/80 bg-muted/25 shrink-0 border-t">
            {/* PRE-SAVE SUMMARY BAR */}
            <div className="border-border/60 border-b bg-gradient-to-r from-amber-500/[0.08] via-orange-500/[0.05] to-rose-500/[0.06] px-5 py-3 sm:px-6">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold text-amber-900 dark:text-amber-200">
                <ReceiptText
                  className="h-3.5 w-3.5 text-orange-600 dark:text-amber-400"
                  aria-hidden="true"
                />
                <span>สรุปรายการซ่อมบำรุงก่อนบันทึก</span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <FooterSummaryCell
                  label="รถ / ทะเบียน"
                  value={carSummaryLabel}
                />

                <FooterSummaryCell
                  label="ผู้ดำเนินการ"
                  value={userSummaryLabel}
                />

                <FooterSummaryCell
                  label="ค่าใช้จ่ายรวมสุทธิ"
                  value={`${formatMoney(Number(form.priceMaintain || 0))} บาท`}
                  highlight
                />
              </div>
            </div>

            {/* FOOTER BUTTONS */}
            <div className="flex flex-col-reverse gap-2.5 px-5 py-3.5 sm:flex-row sm:justify-end sm:px-6">
              <button
                type="button"
                onClick={onClose}
                disabled={isSaving}
                className="border-border bg-background text-muted-foreground hover:bg-muted shadow-2xs inline-flex h-11 items-center justify-center rounded-xl border px-5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
              >
                ยกเลิก
              </button>

              <button
                type="submit"
                disabled={isSaving || isLoadingOptions}
                className="inline-flex h-11 min-w-36 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 px-6 text-sm font-bold text-white shadow-md shadow-orange-500/25 transition-all hover:-translate-y-0.5 hover:from-amber-600 hover:via-orange-600 hover:to-rose-600 hover:shadow-lg disabled:pointer-events-none disabled:opacity-60"
              >
                {isSaving ? (
                  <>
                    <LoaderCircle
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>กำลังบันทึก...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>{isEdit ? 'บันทึกการแก้ไข' : 'บันทึกข้อมูล'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

// =========================================================
// SUB COMPONENTS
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

const inputClass =
  'h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm font-medium text-foreground shadow-2xs outline-none transition-all duration-200 placeholder:text-muted-foreground hover:border-amber-500/40 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 disabled:cursor-not-allowed disabled:opacity-60';

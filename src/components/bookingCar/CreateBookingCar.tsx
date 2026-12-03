'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BadgeCheck,
  CalendarClock,
  CarFront,
  Check,
  Clock3,
  FilePenLine,
  LoaderCircle,
  MapPin,
  Minus,
  PhoneCall,
  Plus,
  ReceiptText,
  Save,
  Smartphone,
  Sparkles,
  UsersRound,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { Controller, useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import type { CarItem, TypeCar } from '@/types/carType';
import { bookingSchema, type BookingForm } from '@/types/bookingCarType';
import BookingDateTimeRange from './BookingDateTimeRange';
import FreeBookingCar from './FreeBookingCar';
import api from '@/lib/axios';
import { formatPhoneNumber } from '@/utils/formatPhone';

const urgencyOptions = [
  {
    value: 'normal',
    label: 'ปกติ',
    description: 'การเดินทางปฏิบัติงานทั่วไป',
    className:
      'border-emerald-500/35 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200',
  },
  {
    value: 'urgent',
    label: 'ด่วน',
    description: 'ต้องการใช้งานเร่งด่วน',
    className:
      'border-amber-500/35 bg-amber-500/12 text-amber-800 dark:text-amber-200',
  },
  {
    value: 'emergency',
    label: 'ฉุกเฉิน',
    description: 'กรณีจำเป็นเร่งด่วนมาก',
    className:
      'border-rose-500/35 bg-rose-500/12 text-rose-800 dark:text-rose-200',
  },
] as const;

export default function CreateBookingCar() {
  const router = useRouter();

  const [availableCars, setAvailableCars] = useState<CarItem[]>([]);
  const [loadingCars, setLoadingCars] = useState(false);
  const [hasCheckedCars, setHasCheckedCars] = useState(false);
  const [carSearch, setCarSearch] = useState('');
  const [typeCars, setTypeCars] = useState<TypeCar[]>([]);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(bookingSchema),
    mode: 'onTouched',
    defaultValues: {
      startDate: '',
      startTime: '',
      endDate: '',
      endTime: '',
      typeCar: '',
      levelStatus: 'normal' as const,
      subject: '',
      destination: '',
      countPeople: 1,
      listPeople: '',
      carCode: '',
      description: '',
      telDep: '',
      phone: '',
    },
  });

  useEffect(() => {
    const loadTypeCars = async () => {
      try {
        const response = await api.get('/api/type-cars', {
          withCredentials: true,
        });

        const data = Array.isArray(response.data?.data)
          ? response.data.data
          : [];

        setTypeCars(
          data.map((item: Record<string, unknown>) => ({
            typeCarId: Number(item.typeCarId ?? item.type_car_id),
            typeName: String(item.typeName ?? item.type_name ?? ''),
          })),
        );
      } catch (error) {
        console.error('Load type cars error:', error);

        if (axios.isAxiosError(error)) {
          toast.error(
            error.response?.data?.message || 'ไม่สามารถโหลดข้อมูลประเภทรถได้',
          );
        } else {
          toast.error('เกิดข้อผิดพลาดระหว่างโหลดประเภทรถ');
        }
      }
    };

    void loadTypeCars();
  }, []);

  const startDate = watch('startDate');
  const startTime = watch('startTime');
  const endDate = watch('endDate');
  const endTime = watch('endTime');
  const selectedTypeCar = watch('typeCar');
  const selectedCarCode = watch('carCode');
  const selectedUrgency = watch('levelStatus');
  const destination = watch('destination');
  const passengerCount = watch('countPeople');

  const filteredCars = useMemo(() => {
    const keyword = carSearch.trim().toLowerCase();
    if (!keyword) return availableCars;

    return availableCars.filter(
      (car) =>
        car.carBrandSub?.toLowerCase().includes(keyword) ||
        car.carBrand?.toLowerCase().includes(keyword) ||
        car.carCode?.toLowerCase().includes(keyword) ||
        car.licensePlate?.toLowerCase().includes(keyword),
    );
  }, [availableCars, carSearch]);

  const selectedCarObj = useMemo(
    () => availableCars.find((c) => c.carCode === selectedCarCode) ?? null,
    [availableCars, selectedCarCode],
  );

  const selectedTypeName = useMemo(() => {
    if (!selectedTypeCar) return '-';
    return (
      typeCars.find((t) => String(t.typeCarId) === selectedTypeCar)?.typeName ??
      '-'
    );
  }, [typeCars, selectedTypeCar]);

  const canCheckAvailability = useMemo(() => {
    if (!startDate || !startTime || !endDate || !endTime) {
      return false;
    }

    const start = new Date(`${startDate}T${startTime}:00`);
    const end = new Date(`${endDate}T${endTime}:00`);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return false;
    }

    return end > start;
  }, [startDate, startTime, endDate, endTime]);

  const checkAvailableCars = async () => {
    const valid = await trigger([
      'startDate',
      'startTime',
      'endDate',
      'endTime',
    ]);

    if (!valid) {
      toast.warning('กรุณาเลือกวันและเวลาให้ครบ');
      return;
    }

    const start = new Date(`${startDate}T${startTime}:00`);
    const end = new Date(`${endDate}T${endTime}:00`);

    if (end <= start) {
      toast.warning('วันและเวลาสิ้นสุดต้องมากกว่าวันและเวลาเริ่มต้น');
      return;
    }

    try {
      setLoadingCars(true);
      setHasCheckedCars(true);
      setValue('carCode', '');

      const response = await api.get('/api/car-bookings/car-calendar-day', {
        params: {
          startDate,
          startTime,
          endDate,
          endTime,
          ...(selectedTypeCar
            ? {
                typeCar: Number(selectedTypeCar),
              }
            : {}),
          _t: Date.now(),
        },
        withCredentials: true,
      });

      const cars = Array.isArray(response.data?.data) ? response.data.data : [];
      setAvailableCars(cars);
      setCarSearch('');

      if (cars.length === 0) {
        toast.warning('ไม่พบรถว่างในช่วงเวลาที่เลือก');
      } else {
        toast.success(`พบรถว่าง ${cars.length} คัน`);
      }
    } catch (error) {
      console.error('Check available cars error:', error);
      setAvailableCars([]);

      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message || 'ไม่สามารถตรวจสอบรถว่างได้',
        );
      } else {
        toast.error('เกิดข้อผิดพลาดระหว่างตรวจสอบรถว่าง');
      }
    } finally {
      setLoadingCars(false);
    }
  };

  useEffect(() => {
    setAvailableCars([]);
    setHasCheckedCars(false);
    setCarSearch('');
    setValue('carCode', '');
  }, [startDate, startTime, endDate, endTime, setValue]);

  const onSubmit: SubmitHandler<BookingForm> = async (data) => {
    try {
      const payload = {
        carCode: data.carCode,
        startDate: data.startDate,
        startTime: data.startTime,
        endDate: data.endDate,
        endTime: data.endTime,
        typeCar: Number(data.typeCar),
        levelStatus: data.levelStatus,
        subject: data.subject.trim(),
        destination: data.destination.trim(),
        description: data.description?.trim() || data.destination.trim(),
        countPeople: Number(data.countPeople),
        listPeople: data.listPeople?.trim() || null,
        telDep: data.telDep.trim(),
        phone: data.phone?.trim() || null,
        status: 'pending' as const,
      };

      const response = await api.post('/api/car-bookings', payload, {
        withCredentials: true,
      });

      toast.success(response.data?.message || 'บันทึกการจองรถเรียบร้อยแล้ว');
      router.push('/calendar');
      router.refresh();
    } catch (error) {
      console.error('Create booking error:', error);

      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message || 'ไม่สามารถบันทึกการจองรถได้',
        );
      } else {
        toast.error('เกิดข้อผิดพลาดระหว่างบันทึกการจองรถ');
      }
    }
  };

  const urgencyLabel =
    urgencyOptions.find((u) => u.value === selectedUrgency)?.label ?? 'ปกติ';

  return (
    <div className="relative mx-auto w-full max-w-[1600px] space-y-5 pb-8">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-16 -z-10 mx-auto h-80 max-w-6xl rounded-full bg-gradient-to-r from-blue-500/[0.05] via-indigo-500/[0.05] to-violet-500/[0.05] blur-3xl"
      />

      {/* TOP HERO BANNER */}
      <section className="border-border/80 bg-card relative overflow-hidden rounded-3xl border shadow-sm">
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600"
        />

        <div className="relative flex flex-col gap-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 py-6 text-white sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div className="pointer-events-none absolute -right-14 -top-20 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-20 left-1/3 h-44 w-44 rounded-full bg-violet-400/20 blur-2xl" />

          <div className="relative flex items-center gap-4">
            <div className="h-13 w-13 flex shrink-0 items-center justify-center rounded-2xl border border-white/25 bg-white/15 shadow-lg ring-1 ring-inset ring-white/20 backdrop-blur-md sm:h-14 sm:w-14">
              <CarFront className="h-7 w-7" aria-hidden="true" />
            </div>

            <div className="min-w-0">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-50 ring-1 ring-inset ring-white/25">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Car Booking Management
              </span>

              <h1 className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">
                จองรถราชการ
              </h1>

              <p className="mt-0.5 text-xs text-blue-100 sm:text-sm">
                เลือกวันเวลา ตรวจสอบรถว่าง และกรอกรายละเอียดการเดินทาง
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => router.push('/calendar')}
            className="bg-white/12 relative inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-white/25 px-4 text-xs font-bold text-white shadow-sm backdrop-blur transition-all hover:bg-white/20 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>กลับหน้าปฏิทิน</span>
          </button>
        </div>
      </section>

      {/* BENTO 2 COLUMNS: LEFT FORM STEPS (8 COLS) + RIGHT STICKY SUMMARY (4 COLS) */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start"
      >
        {/* LEFT COLUMN */}
        <div className="space-y-6 xl:col-span-8">
          {/* STEP 1: DATE / TIME */}
          <FormSection
            step="1"
            icon={<CalendarClock className="h-4 w-4" aria-hidden="true" />}
            title="วันและเวลาการเดินทาง"
            description="เลือกวันเริ่ม เวลาเริ่ม ถึงวันที่ และถึงเวลา เพื่อตรวจสอบรถที่ว่าง"
            badgeClass="from-blue-600 to-indigo-600"
          >
            <BookingDateTimeRange
              register={register}
              errors={errors}
              loadingCars={loadingCars}
              canCheckAvailability={canCheckAvailability}
              onCheckAvailability={checkAvailableCars}
            />
          </FormSection>

          {/* STEP 2: TYPE & AVAILABLE CAR */}
          <FormSection
            step="2"
            icon={<FilePenLine className="h-4 w-4" aria-hidden="true" />}
            title="ประเภทรถและเลือกรถที่ว่าง"
            description="เลือกประเภทรถและรถที่ว่างในช่วงวันเวลาที่กำหนด"
            badgeClass="from-indigo-600 to-violet-600"
            extraBadge={
              hasCheckedCars ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  ว่าง {availableCars.length.toLocaleString('th-TH')} คัน
                </span>
              ) : null
            }
          >
            <FreeBookingCar
              control={control}
              errors={errors}
              setValue={setValue}
              typeCars={typeCars}
              availableCars={availableCars}
              filteredCars={filteredCars}
              loadingCars={loadingCars}
              hasCheckedCars={hasCheckedCars}
              selectedCarCode={selectedCarCode}
              carSearch={carSearch}
              onCarSearchChange={setCarSearch}
            />
          </FormSection>

          {/* STEP 3: TRAVEL DETAILS */}
          <FormSection
            step="3"
            icon={<Clock3 className="h-4 w-4" aria-hidden="true" />}
            title="รายละเอียดการเดินทางและผู้ติดต่อ"
            description="ระบุระดับความเร่งด่วน วัตถุประสงค์ สถานที่ปลายทาง และเบอร์ติดต่อ"
            badgeClass="from-blue-600 via-indigo-600 to-violet-600"
          >
            <div className="space-y-5">
              {/* URGENCY */}
              <FormField
                label="ความเร่งด่วน"
                error={errors.levelStatus?.message}
              >
                <Controller
                  name="levelStatus"
                  control={control}
                  render={({ field }) => (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {urgencyOptions.map((option) => {
                        const selected = field.value === option.value;

                        return (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => field.onChange(option.value)}
                            className={`relative min-h-20 rounded-2xl border p-3.5 text-left transition-all duration-150 ${
                              selected
                                ? `${option.className} shadow-xs ring-2 ring-blue-500/15`
                                : 'border-border bg-background text-foreground hover:border-blue-500/40'
                            }`}
                          >
                            {selected && (
                              <span className="bg-background/80 shadow-2xs absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full">
                                <Check className="h-3 w-3" aria-hidden="true" />
                              </span>
                            )}

                            <p className="text-xs font-extrabold sm:text-sm">
                              {option.label}
                            </p>
                            <p className="text-muted-foreground mt-1 pr-6 text-[11px] leading-relaxed">
                              {option.description}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  )}
                />
              </FormField>

              {/* SUBJECT & DESTINATION */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <FormField
                  label="จองใช้รถเพื่อ"
                  error={errors.subject?.message}
                >
                  <textarea
                    {...register('subject')}
                    rows={4}
                    placeholder="เช่น ไปราชการ ประชุมชี้แจง รับส่งเอกสาร หรือออกพื้นที่"
                    className={getTextareaClass(Boolean(errors.subject))}
                  />
                </FormField>

                <FormField
                  label="สถานที่ไป"
                  error={errors.destination?.message}
                >
                  <div className="relative">
                    <MapPin
                      className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-blue-600 dark:text-blue-400"
                      aria-hidden="true"
                    />
                    <textarea
                      {...register('destination')}
                      rows={4}
                      placeholder="ระบุสถานที่ หน่วยงาน หรือจังหวัดปลายทาง"
                      className={`${getTextareaClass(
                        Boolean(errors.destination),
                      )} pl-10`}
                    />
                  </div>
                </FormField>
              </div>

              {/* PHONES */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <FormField
                  label="เบอร์โทรศัพท์ภายใน"
                  error={errors.telDep?.message}
                >
                  <div className="relative">
                    <PhoneCall
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-600 dark:text-blue-400"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      {...register('telDep')}
                      placeholder="เช่น 1234"
                      autoComplete="off"
                      className={getInputClass(Boolean(errors.telDep))}
                    />
                  </div>
                </FormField>

                <FormField
                  label="เบอร์โทรศัพท์ส่วนตัว"
                  error={errors.phone?.message}
                >
                  <div className="relative">
                    <Smartphone
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-indigo-600 dark:text-indigo-400"
                      aria-hidden="true"
                    />
                    <input
                      type="tel"
                      inputMode="numeric"
                      value={formatPhoneNumber(watch('phone') || '')}
                      onChange={(e) => {
                        const value = e.target.value
                          .replace(/\D/g, '')
                          .slice(0, 10);

                        setValue('phone', value, {
                          shouldValidate: true,
                          shouldDirty: true,
                        });
                      }}
                      maxLength={12}
                      placeholder="081-234-5678"
                      autoComplete="tel"
                      className={getInputClass(Boolean(errors.phone))}
                    />
                  </div>
                </FormField>
              </div>
            </div>
          </FormSection>

          {/* STEP 4: PASSENGERS */}
          <FormSection
            step="4"
            icon={<UsersRound className="h-4 w-4" aria-hidden="true" />}
            title="ข้อมูลผู้โดยสาร"
            description="ระบุจำนวนและรายชื่อผู้ร่วมเดินทาง"
            badgeClass="from-indigo-600 to-violet-600"
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
              <div className="md:col-span-4">
                <FormField
                  label="จำนวนผู้โดยสาร"
                  error={errors.countPeople?.message}
                >
                  <Controller
                    name="countPeople"
                    control={control}
                    render={({ field }) => (
                      <div className="border-border bg-background shadow-2xs flex h-11 items-center overflow-hidden rounded-xl border transition focus-within:border-blue-600 focus-within:ring-4 focus-within:ring-blue-500/10">
                        <button
                          type="button"
                          onClick={() =>
                            field.onChange(Math.max(1, Number(field.value) - 1))
                          }
                          aria-label="ลดจำนวนผู้โดยสาร"
                          className="text-muted-foreground hover:bg-muted flex h-full w-11 items-center justify-center transition hover:text-blue-600"
                        >
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>

                        <input
                          type="number"
                          min={1}
                          max={100}
                          value={field.value}
                          onChange={(event) =>
                            field.onChange(
                              Math.max(
                                1,
                                Math.min(100, Number(event.target.value) || 1),
                              ),
                            )
                          }
                          className="border-border text-foreground h-full min-w-0 flex-1 border-x bg-transparent text-center text-sm font-extrabold tabular-nums outline-none"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            field.onChange(
                              Math.min(100, Number(field.value) + 1),
                            )
                          }
                          aria-label="เพิ่มจำนวนผู้โดยสาร"
                          className="text-muted-foreground hover:bg-muted flex h-full w-11 items-center justify-center transition hover:text-blue-600"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  />
                </FormField>

                <div className="mt-3 flex items-center gap-2 rounded-xl border border-blue-500/20 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 px-3.5 py-2.5 text-xs">
                  <UsersRound
                    className="h-4 w-4 text-blue-600 dark:text-blue-400"
                    aria-hidden="true"
                  />
                  <span className="text-muted-foreground font-medium">
                    ผู้โดยสารทั้งหมด
                  </span>
                  <span className="ml-auto font-extrabold tabular-nums text-blue-700 dark:text-blue-300">
                    {passengerCount} คน
                  </span>
                </div>
              </div>

              <div className="md:col-span-8">
                <FormField
                  label="รายชื่อผู้โดยสาร"
                  error={errors.listPeople?.message}
                >
                  <textarea
                    {...register('listPeople')}
                    rows={4}
                    placeholder={`กรอกรายชื่อผู้โดยสาร คนละ 1 บรรทัด\nตัวอย่าง:\nนายสมชาย ใจดี\nนางสาวสมหญิง รักงาน`}
                    className={getTextareaClass(Boolean(errors.listPeople))}
                  />
                </FormField>
              </div>
            </div>
          </FormSection>
        </div>

        {/* RIGHT STICKY SUMMARY + SUBMIT */}
        <aside className="space-y-5 xl:sticky xl:top-24 xl:col-span-4">
          <div className="border-border/80 bg-card overflow-hidden rounded-3xl border shadow-sm">
            <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600" />

            <div className="p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-2">
                <span className="text-foreground inline-flex items-center gap-1.5 text-xs font-extrabold sm:text-sm">
                  <ReceiptText
                    className="h-4 w-4 text-blue-600 dark:text-blue-400"
                    aria-hidden="true"
                  />
                  สรุปรายการจองรถ
                </span>

                <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/15 px-2.5 py-0.5 text-[10px] font-bold text-blue-800 dark:text-blue-200">
                  <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                  {urgencyLabel}
                </span>
              </div>

              <div className="border-border/70 bg-muted/20 space-y-2.5 rounded-2xl border p-4 text-xs">
                <SummaryRow
                  label="วันเริ่ม - เวลา"
                  value={
                    startDate ? `${startDate} ${startTime || '--:--'}` : '-'
                  }
                />
                <SummaryRow
                  label="ถึงวันที่ - เวลา"
                  value={endDate ? `${endDate} ${endTime || '--:--'}` : '-'}
                />
                <SummaryRow label="ประเภทรถ" value={selectedTypeName} />
                <SummaryRow
                  label="รถที่เลือก"
                  value={
                    selectedCarObj
                      ? `${selectedCarObj.carCode} (${selectedCarObj.licensePlate || '-'})`
                      : selectedCarCode || 'ยังไม่ได้เลือกรถ'
                  }
                  highlight={Boolean(selectedCarCode)}
                />
                <SummaryRow
                  label="ปลายทาง"
                  value={destination?.trim() || '-'}
                />
                <SummaryRow
                  label="ผู้โดยสาร"
                  value={`${passengerCount || 1} คน`}
                />
              </div>

              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  type="submit"
                  disabled={isSubmitting || loadingCars}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-6 text-sm font-bold text-white shadow-md shadow-blue-600/25 ring-1 ring-inset ring-white/20 transition-all hover:-translate-y-0.5 hover:from-blue-700 hover:via-indigo-700 hover:to-violet-700 hover:shadow-lg disabled:pointer-events-none disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <LoaderCircle
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span>กำลังบันทึกการจอง...</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" aria-hidden="true" />
                      <span>ยืนยันการจองรถ</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => router.push('/booking-cars')}
                  disabled={isSubmitting}
                  className="border-border bg-background text-muted-foreground hover:bg-muted shadow-2xs inline-flex h-10 w-full items-center justify-center rounded-xl border px-5 text-xs font-semibold transition disabled:opacity-50"
                >
                  ยกเลิก
                </button>
              </div>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}

function FormSection({
  step,
  icon,
  title,
  description,
  badgeClass,
  extraBadge,
  children,
}: {
  step: string;
  icon: ReactNode;
  title: string;
  description: string;
  badgeClass: string;
  extraBadge?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="border-border/80 bg-card overflow-hidden rounded-3xl border shadow-sm">
      <div className="border-border/70 flex items-center justify-between gap-3 border-b bg-gradient-to-r from-blue-500/[0.06] via-indigo-500/[0.03] to-transparent px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${badgeClass} text-xs font-extrabold text-white shadow-sm`}
          >
            {step}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-blue-700 dark:text-blue-300">{icon}</span>
              <h2 className="text-foreground truncate text-sm font-extrabold sm:text-base">
                {title}
              </h2>
            </div>
            <p className="text-muted-foreground mt-0.5 truncate text-xs">
              {description}
            </p>
          </div>
        </div>

        {extraBadge && <div className="shrink-0">{extraBadge}</div>}
      </div>

      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

function FormField({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      {label && (
        <label className="text-foreground mb-1.5 block text-xs font-semibold">
          {label}
        </label>
      )}
      {children}
      {error && (
        <p className="mt-1.5 text-xs font-medium text-rose-500">{error}</p>
      )}
    </div>
  );
}

function SummaryRow({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground shrink-0 font-medium">
        {label}
      </span>
      <span
        title={value}
        className={`min-w-0 truncate text-right font-bold tabular-nums ${
          highlight ? 'text-blue-700 dark:text-blue-300' : 'text-foreground'
        }`}
      >
        {value}
      </span>
    </div>
  );
}

function getInputClass(hasError: boolean) {
  return [
    'h-11 w-full rounded-xl border bg-background pl-10 pr-4',
    'text-xs font-medium text-foreground shadow-2xs outline-none sm:text-sm',
    'transition-all duration-150 placeholder:text-muted-foreground',
    hasError
      ? 'border-rose-500 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10'
      : 'border-border hover:border-blue-500/40 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10',
  ].join(' ');
}

function getTextareaClass(hasError: boolean) {
  return [
    'w-full resize-none rounded-xl border bg-background px-4 py-3',
    'text-xs font-medium leading-relaxed text-foreground shadow-2xs outline-none sm:text-sm',
    'transition-all duration-150 placeholder:text-muted-foreground',
    hasError
      ? 'border-rose-500 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10'
      : 'border-border hover:border-blue-500/40 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10',
  ].join(' ');
}

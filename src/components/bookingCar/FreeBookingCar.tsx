'use client';

import Image from 'next/image';
import { CarFront, Check, LoaderCircle, Search, X } from 'lucide-react';
import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormSetValue,
} from 'react-hook-form';

import FormField from '@/components/form/FormField';
import type { BookingForm } from '@/types/bookingCarType';
import type { CarItem, TypeCar } from '@/types/carType';
import { getImageUrl } from '@/lib/image';

type FreeBookingCarProps = {
  control: Control<BookingForm>;
  errors: FieldErrors<BookingForm>;
  setValue: UseFormSetValue<BookingForm>;

  typeCars: TypeCar[];

  availableCars: CarItem[];
  filteredCars: CarItem[];

  loadingCars: boolean;
  hasCheckedCars: boolean;

  selectedCarCode?: string;
  carSearch: string;

  onCarSearchChange: (value: string) => void;
};

export default function FreeBookingCar({
  control,
  errors,
  setValue,
  typeCars,
  availableCars,
  filteredCars,
  loadingCars,
  hasCheckedCars,
  selectedCarCode,
  carSearch,
  onCarSearchChange,
}: FreeBookingCarProps) {
  return (
    <div className="space-y-5">
      {/* =====================================================
          CAR TYPE SELECTOR
      ====================================================== */}
      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-foreground text-xs font-extrabold sm:text-sm">
              ประเภทรถ <span className="text-rose-500">*</span>
            </h3>
            <p className="text-muted-foreground mt-0.5 text-[11px]">
              เลือกประเภทของยานพาหนะที่ต้องการจองใช้งาน
            </p>
          </div>
        </div>

        <FormField label="" error={errors.typeCar?.message}>
          <Controller
            name="typeCar"
            control={control}
            render={({ field }) => (
              <>
                {typeCars.length === 0 ? (
                  <div className="border-border bg-muted/25 rounded-2xl border border-dashed px-4 py-5 text-center">
                    <CarFront
                      className="text-muted-foreground/60 mx-auto h-6 w-6"
                      aria-hidden="true"
                    />
                    <p className="text-muted-foreground mt-2 text-xs font-medium">
                      ไม่พบข้อมูลประเภทรถ
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
                    {typeCars.map((item) => {
                      const selected = field.value === String(item.typeCarId);

                      return (
                        <button
                          key={item.typeCarId}
                          type="button"
                          onClick={() => {
                            field.onChange(String(item.typeCarId));
                            setValue('carCode', '', {
                              shouldDirty: true,
                              shouldValidate: true,
                            });
                          }}
                          className={`relative flex min-h-14 items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all duration-150 ${
                            selected
                              ? 'shadow-xs border-blue-600 bg-gradient-to-r from-blue-500/15 via-indigo-500/10 to-violet-500/10 text-blue-800 ring-2 ring-blue-500/20 dark:text-blue-200'
                              : 'border-border bg-background text-foreground hover:border-blue-500/40 hover:bg-blue-500/[0.04]'
                          }`}
                        >
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
                              selected
                                ? 'shadow-2xs bg-gradient-to-br from-blue-600 to-indigo-600 text-white'
                                : 'bg-muted text-muted-foreground'
                            }`}
                          >
                            <CarFront className="h-4 w-4" aria-hidden="true" />
                          </span>

                          <span className="min-w-0 flex-1 truncate text-xs font-bold">
                            {item.typeName}
                          </span>

                          {selected && (
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
                              <Check className="h-3 w-3" aria-hidden="true" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          />
        </FormField>
      </div>

      <div className="border-border/70 border-t" />

      {/* =====================================================
          AVAILABLE CARS HEADER
      ====================================================== */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/15 to-indigo-500/15 text-blue-700 ring-1 ring-inset ring-blue-500/25 dark:text-blue-300">
            <CarFront className="h-4 w-4" aria-hidden="true" />
          </span>

          <div>
            <h3 className="text-foreground text-xs font-extrabold sm:text-sm">
              รถที่ว่างในช่วงเวลาที่เลือก
            </h3>
            <p className="text-muted-foreground mt-0.5 text-[11px]">
              คลิกที่การ์ดรถเพื่อเลือกรถคันที่ต้องการใช้งาน
            </p>
          </div>
        </div>

        {hasCheckedCars && (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold tabular-nums ${
              availableCars.length > 0
                ? 'border-emerald-500/25 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'border-border bg-muted text-muted-foreground'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                availableCars.length > 0 ? 'bg-emerald-500' : 'bg-slate-400'
              }`}
            />
            {availableCars.length.toLocaleString('th-TH')} คัน
          </span>
        )}
      </div>

      {/* =====================================================
          SEARCH AVAILABLE CARS
      ====================================================== */}
      {availableCars.length > 0 && (
        <div className="relative">
          <Search
            className="text-muted-foreground pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
            aria-hidden="true"
          />

          <input
            value={carSearch}
            onChange={(event) => onCarSearchChange(event.target.value)}
            placeholder="ค้นหารุ่นรถ ยี่ห้อ รหัสรถ หรือเลขทะเบียน..."
            className={`border-border bg-background text-foreground placeholder:text-muted-foreground shadow-2xs h-10 w-full rounded-xl border pl-10 text-xs font-medium outline-none transition-all hover:border-blue-500/40 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 sm:text-sm ${
              carSearch ? 'pr-10' : 'pr-4'
            }`}
          />

          {carSearch && (
            <button
              type="button"
              onClick={() => onCarSearchChange('')}
              title="ล้างการค้นหา"
              aria-label="ล้างการค้นหา"
              className="text-muted-foreground absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg transition hover:bg-rose-500/10 hover:text-rose-600"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {/* =====================================================
          AVAILABLE CARS GRID
      ====================================================== */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {loadingCars ? (
          <div className="col-span-full flex min-h-40 items-center justify-center">
            <div className="text-center">
              <LoaderCircle
                className="mx-auto h-7 w-7 animate-spin text-blue-600"
                aria-hidden="true"
              />
              <p className="text-muted-foreground mt-2 text-xs font-medium">
                กำลังตรวจสอบรถว่าง...
              </p>
            </div>
          </div>
        ) : !hasCheckedCars ? (
          <div className="col-span-full">
            <EmptyCarState
              title="ยังไม่ได้ตรวจสอบรถว่าง"
              description="เลือกวันเริ่ม เวลาเริ่ม ถึงวันที่ และถึงเวลา แล้วกดปุ่มตรวจสอบรถที่ว่าง"
            />
          </div>
        ) : filteredCars.length === 0 ? (
          <div className="col-span-full">
            <EmptyCarState
              title={carSearch ? 'ไม่พบรถที่ค้นหา' : 'ไม่พบรถว่างในช่วงเวลานี้'}
              description={
                carSearch
                  ? 'ลองเปลี่ยนคำค้นหาแล้วลองใหม่อีกครั้ง'
                  : 'ลองเปลี่ยนช่วงวันหรือเวลา แล้วกดตรวจสอบรถที่ว่างอีกครั้ง'
              }
            />
          </div>
        ) : (
          filteredCars.map((car) => {
            const selected = selectedCarCode === car.carCode;
            const mainImage = getMainCarImage(car.carImage);
            const carTitle =
              [car.carBrand, car.carBrandSub].filter(Boolean).join(' ') || '-';

            return (
              <button
                key={car.id}
                type="button"
                onClick={() =>
                  setValue('carCode', car.carCode, {
                    shouldValidate: true,
                    shouldDirty: true,
                    shouldTouch: true,
                  })
                }
                className={`bg-card group relative overflow-hidden rounded-2xl border text-left transition-all duration-200 ${
                  selected
                    ? 'to-card border-blue-600 bg-gradient-to-b from-blue-500/[0.08] via-indigo-500/[0.04] shadow-md ring-2 ring-blue-500/20'
                    : 'border-border/80 shadow-2xs hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-md'
                }`}
              >
                <div className="bg-muted/30 relative aspect-video overflow-hidden">
                  {mainImage ? (
                    <Image
                      src={getImageUrl(mainImage)}
                      alt={carTitle}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, 320px"
                      className="object-contain p-2.5 transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <CarFront
                        className="text-muted-foreground/40 h-9 w-9"
                        aria-hidden="true"
                      />
                    </div>
                  )}

                  <span className="shadow-xs absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                    ว่าง
                  </span>

                  <span
                    className={`absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full border-2 transition ${
                      selected
                        ? 'shadow-xs border-blue-600 bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                        : 'border-border bg-background/90 text-transparent'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>

                <div className="p-3.5">
                  <h4
                    className={`truncate text-sm font-extrabold ${
                      selected
                        ? 'text-blue-700 dark:text-blue-300'
                        : 'text-foreground'
                    }`}
                  >
                    {carTitle}
                  </h4>

                  <p className="text-muted-foreground mt-0.5 text-[11px] tabular-nums">
                    รหัสรถ {car.carCode || '-'}
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="shadow-2xs inline-flex rounded-md border border-slate-300/90 bg-gradient-to-b from-white to-slate-100 px-2.5 py-1 text-xs font-bold tabular-nums text-slate-800 dark:border-slate-700 dark:from-slate-800 dark:to-slate-900 dark:text-slate-100">
                      {car.licensePlate || '-'}
                    </span>

                    {selected && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-blue-300">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        เลือกแล้ว
                      </span>
                    )}
                  </div>
                </div>

                {selected && (
                  <div className="h-1 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600" />
                )}
              </button>
            );
          })
        )}
      </div>

      {errors.carCode?.message && (
        <p className="text-xs font-medium text-rose-500">
          {errors.carCode.message}
        </p>
      )}
    </div>
  );
}

function EmptyCarState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="border-border bg-muted/20 flex min-h-40 flex-col items-center justify-center rounded-2xl border border-dashed px-5 py-6 text-center">
      <div className="border-border bg-background shadow-2xs flex h-10 w-10 items-center justify-center rounded-xl border">
        <CarFront
          className="text-muted-foreground/60 h-5 w-5"
          aria-hidden="true"
        />
      </div>

      <p className="text-foreground mt-3 text-xs font-bold sm:text-sm">
        {title}
      </p>

      <p className="text-muted-foreground mt-1 max-w-sm text-xs leading-relaxed">
        {description}
      </p>
    </div>
  );
}

function getMainCarImage(carImage?: string | null): string | null {
  if (!carImage) return null;

  try {
    const parsed: unknown = JSON.parse(carImage);

    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const data = parsed as {
        main?: unknown;
        images?: unknown;
      };

      if (typeof data.main === 'string' && data.main.trim()) {
        return data.main;
      }

      if (Array.isArray(data.images) && typeof data.images[0] === 'string') {
        return data.images[0];
      }
    }

    if (Array.isArray(parsed) && typeof parsed[0] === 'string') {
      return parsed[0];
    }
  } catch {
    if (
      carImage.startsWith('/') ||
      carImage.startsWith('http://') ||
      carImage.startsWith('https://')
    ) {
      return carImage;
    }
  }

  return null;
}

'use client';

import type { SelectHTMLAttributes } from 'react';
import {
  CalendarDays,
  ChevronDown,
  Clock,
  LoaderCircle,
  Search,
} from 'lucide-react';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';

import Input from '@/components/form/input/InputField';
import FormField from '@/components/form/FormField';
import type { BookingForm } from '@/types/bookingCarType';

type BookingDateTimeRangeProps = {
  register: UseFormRegister<BookingForm>;
  errors: FieldErrors<BookingForm>;

  loadingCars: boolean;
  canCheckAvailability: boolean;

  onCheckAvailability: () => void;
};

const timeOptions = Array.from({ length: 48 }, (_, index) => {
  const hour = Math.floor(index / 2);
  const minute = index % 2 === 0 ? '00' : '30';

  return `${String(hour).padStart(2, '0')}:${minute}`;
});

export default function BookingDateTimeRange({
  register,
  errors,
  loadingCars,
  canCheckAvailability,
  onCheckAvailability,
}: BookingDateTimeRangeProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-[1.2fr_0.8fr_1.2fr_0.8fr]">
        {/* START DATE */}
        <FormField label="วันเริ่มจอง" error={errors.startDate?.message}>
          <div className="relative">
            <Input
              type="date"
              {...register('startDate')}
              error={Boolean(errors.startDate)}
            />
          </div>
        </FormField>

        {/* START TIME */}
        <FormField label="เวลาเริ่มจอง" error={errors.startTime?.message}>
          <TimeSelect
            {...register('startTime')}
            hasError={Boolean(errors.startTime)}
          />
        </FormField>

        {/* END DATE */}
        <FormField label="ถึงวันที่" error={errors.endDate?.message}>
          <div className="relative">
            <Input
              type="date"
              {...register('endDate')}
              error={Boolean(errors.endDate)}
            />
          </div>
        </FormField>

        {/* END TIME */}
        <FormField label="ถึงเวลา" error={errors.endTime?.message}>
          <TimeSelect
            {...register('endTime')}
            hasError={Boolean(errors.endTime)}
          />
        </FormField>
      </div>

      {/* HELPER + CHECK BUTTON */}
      <div className="border-border/70 bg-muted/20 flex flex-col gap-3 rounded-2xl border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-muted-foreground flex items-center gap-2 text-xs">
          <CalendarDays
            className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
            aria-hidden="true"
          />
          <span>กรุณาเลือกวันและเวลาให้ครบถ้วน แล้วกดปุ่มตรวจสอบรถที่ว่าง</span>
        </div>

        <button
          type="button"
          onClick={onCheckAvailability}
          disabled={!canCheckAvailability || loadingCars}
          className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 text-xs font-bold text-white shadow-md shadow-blue-600/25 ring-1 ring-inset ring-white/20 transition-all hover:-translate-y-0.5 hover:from-blue-700 hover:via-indigo-700 hover:to-violet-700 hover:shadow-lg disabled:pointer-events-none disabled:opacity-50 sm:w-auto sm:text-sm"
        >
          {loadingCars ? (
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Search className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{loadingCars ? 'กำลังตรวจสอบ...' : 'ตรวจสอบรถที่ว่าง'}</span>
        </button>
      </div>
    </div>
  );
}

function TimeSelect({
  hasError,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & {
  hasError?: boolean;
}) {
  return (
    <div className="relative">
      <Clock
        className="text-muted-foreground pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
        aria-hidden="true"
      />
      <select
        {...props}
        className={`bg-background text-foreground shadow-2xs h-11 w-full cursor-pointer appearance-none rounded-xl border pl-9 pr-9 text-xs font-semibold tabular-nums outline-none transition-all sm:text-sm ${
          hasError
            ? 'border-rose-500 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10'
            : 'border-border hover:border-blue-500/40 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10'
        }`}
      >
        <option value="">--:--</option>

        {timeOptions.map((time) => (
          <option key={time} value={time}>
            {time} น.
          </option>
        ))}
      </select>

      <ChevronDown
        className="text-muted-foreground pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2"
        aria-hidden="true"
      />
    </div>
  );
}

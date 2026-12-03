'use client';

import { useEffect } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  CarFront,
  Droplets,
  Fuel,
  LoaderCircle,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';

import type { CarOilItem } from '@/types/carOilType';

type DeleteCarOilModalProps = {
  isOpen: boolean;
  item: CarOilItem | null;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export default function DeleteCarOilModal({
  isOpen,
  item,
  isDeleting,
  onClose,
  onConfirm,
}: DeleteCarOilModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isDeleting) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isDeleting, onClose]);

  if (!isOpen || !item) return null;

  const carTitle =
    [item.carBrand, item.carBrandSub].filter(Boolean).join(' ').trim() ||
    item.carCode ||
    'ไม่ระบุข้อมูลรถ';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-car-oil-title"
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isDeleting) {
          onClose();
        }
      }}
    >
      <div className="border-border/80 bg-card text-card-foreground relative w-full max-w-md overflow-hidden rounded-3xl border shadow-2xl">
        {/* TOP GRADIENT ACCENT BAR */}
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600"
        />

        {/* ================= HEADER ================= */}
        <div className="border-border/70 relative overflow-hidden border-b bg-gradient-to-br from-amber-500/[0.08] via-orange-500/[0.05] to-rose-500/[0.08] px-5 py-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-rose-500/15 blur-2xl"
          />

          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            aria-label="ปิดหน้าต่าง"
            className="border-border/70 bg-background/80 text-muted-foreground absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl border transition hover:border-rose-500/35 hover:bg-rose-500/10 hover:text-rose-600 disabled:pointer-events-none disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="relative flex flex-col items-center text-center">
            <div className="relative mb-3">
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-rose-500/25 blur-xl"
              />

              <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-600 text-white shadow-lg shadow-rose-500/25 ring-1 ring-inset ring-white/25">
                <Trash2 className="h-6 w-6" aria-hidden="true" />
              </div>
            </div>

            <h2
              id="delete-car-oil-title"
              className="bg-gradient-to-r from-slate-900 via-rose-950 to-red-900 bg-clip-text text-lg font-extrabold tracking-tight text-transparent dark:from-white dark:via-rose-100 dark:to-amber-200"
            >
              ยืนยันการลบข้อมูลเติมน้ำมัน
            </h2>

            <p className="text-muted-foreground mt-1 max-w-xs text-xs leading-relaxed">
              กรุณาตรวจสอบรายละเอียดรายการด้านล่างให้ถูกต้องก่อนยืนยันการลบ
            </p>
          </div>
        </div>

        {/* ================= CONTENT ================= */}
        <div className="space-y-4 p-5">
          {/* RECORD DETAIL CARD */}
          <div className="border-border/80 bg-muted/20 overflow-hidden rounded-2xl border">
            {/* CAR INFO */}
            <div className="p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500/15 to-rose-500/15 text-orange-600 ring-1 ring-inset ring-orange-500/25 dark:text-orange-300">
                  <CarFront className="h-5 w-5" aria-hidden="true" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-muted-foreground text-[10px] font-semibold">
                    ข้อมูลรถยนต์
                  </p>

                  <p
                    className="text-foreground mt-0.5 truncate text-sm font-extrabold"
                    title={carTitle}
                  >
                    {carTitle}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {item.licensePlate && (
                      <span className="shadow-2xs inline-flex items-center rounded-md border border-slate-300/90 bg-gradient-to-b from-white to-slate-100 px-2 py-0.5 text-[11px] font-bold tabular-nums text-slate-800 dark:border-slate-700 dark:from-slate-800 dark:to-slate-900 dark:text-slate-100">
                        {item.licensePlate}
                      </span>
                    )}

                    {item.carCode && (
                      <span className="inline-flex items-center rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold tabular-nums text-amber-800 ring-1 ring-inset ring-amber-500/25 dark:text-amber-300">
                        {item.carCode}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* OIL TYPE & DATE */}
            <div className="border-border/70 divide-border/70 grid grid-cols-2 divide-x border-t">
              <div className="flex items-center gap-2.5 p-3.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300">
                  <Fuel className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-muted-foreground text-[10px] font-semibold">
                    ชนิดน้ำมัน
                  </p>
                  <p className="text-foreground truncate text-xs font-bold">
                    {item.oilName || '-'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 p-3.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-500/15 text-orange-700 dark:text-orange-300">
                  <CalendarDays className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-muted-foreground text-[10px] font-semibold">
                    วันที่เติม
                  </p>
                  <p className="text-foreground truncate text-xs font-bold tabular-nums">
                    {formatShortDate(item.dateOil)}
                  </p>
                </div>
              </div>
            </div>

            {/* LITER & PRICE SUMMARY */}
            <div className="border-border/70 flex items-center justify-between gap-3 border-t bg-gradient-to-r from-amber-500/[0.08] via-orange-500/[0.06] to-rose-500/[0.08] px-4 py-3">
              <div className="flex items-center gap-1.5 text-xs">
                <Droplets
                  className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400"
                  aria-hidden="true"
                />
                <span className="text-muted-foreground">ปริมาณ:</span>
                <span className="text-foreground font-bold tabular-nums">
                  {formatNumber(item.literOil)} ลิตร
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-xs">
                <Wallet
                  className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400"
                  aria-hidden="true"
                />
                <span className="font-extrabold tabular-nums text-rose-700 dark:text-rose-300">
                  {formatMoney(item.priceOil)} บาท
                </span>
              </div>
            </div>
          </div>

          {/* WARNING CALLOUT */}
          <div className="flex items-start gap-3 rounded-2xl border border-rose-500/25 bg-gradient-to-r from-rose-500/10 to-red-500/10 px-3.5 py-3">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400"
              aria-hidden="true"
            />

            <p className="text-xs leading-relaxed text-rose-800 dark:text-rose-200">
              เมื่อยืนยันการลบแล้ว{' '}
              <strong className="font-bold">ไม่สามารถกู้คืนรายการนี้ได้</strong>{' '}
              กรุณาตรวจสอบให้แน่ใจก่อนดำเนินการ
            </p>
          </div>
        </div>

        {/* ================= FOOTER ================= */}
        <div className="border-border/80 bg-muted/25 flex gap-2.5 border-t px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="border-border bg-background text-muted-foreground hover:bg-muted shadow-2xs h-10 flex-1 rounded-xl border px-4 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            ยกเลิก
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 via-rose-500 to-red-600 px-4 text-xs font-bold text-white shadow-md shadow-rose-500/25 transition-all hover:-translate-y-0.5 hover:from-orange-600 hover:via-rose-600 hover:to-red-700 hover:shadow-lg disabled:pointer-events-none disabled:opacity-60"
          >
            {isDeleting ? (
              <>
                <LoaderCircle
                  className="h-4 w-4 animate-spin"
                  aria-hidden="true"
                />
                <span>กำลังลบ...</span>
              </>
            ) : (
              <>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>ยืนยันการลบ</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// HELPERS
// ============================================================

function formatShortDate(value?: string | null) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';

  return new Intl.DateTimeFormat('th-TH', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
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

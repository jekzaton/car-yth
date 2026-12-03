'use client';

import Image from 'next/image';
import type { ChangeEvent, ReactNode, RefObject } from 'react';
import {
  Briefcase,
  Building2,
  Camera,
  ImagePlus,
  Layers,
  LoaderCircle,
  RotateCcw,
  Save,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react';

export type ProfileHeaderUser = {
  prefix: string;
  firstName: string;
  lastName: string;

  statusLevel: 'user' | 'member' | 'admin';

  positionName?: string | null;
  departmentName?: string | null;
  systemName?: string | null;
};

type ProfileHeaderProps = {
  user: ProfileHeaderUser;

  previewImage: string | null;
  profileFile: File | null;

  isSaving: boolean;

  fileInputRef: RefObject<HTMLInputElement | null>;

  onReset: () => void;
  onImageChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemoveSelectedImage: () => void;
};

export default function ProfileHeader({
  user,
  previewImage,
  profileFile,
  isSaving,
  fileInputRef,
  onReset,
  onImageChange,
  onRemoveSelectedImage,
}: ProfileHeaderProps) {
  const fullName =
    `${user.prefix ?? ''}${user.firstName ?? ''} ${user.lastName ?? ''}`.trim();

  const initial =
    user.firstName?.trim().charAt(0).toUpperCase() ||
    user.lastName?.trim().charAt(0).toUpperCase() ||
    '';

  const handleSelectImage = () => {
    fileInputRef.current?.click();
  };

  return (
    <section className="border-border/80 bg-card relative overflow-hidden rounded-3xl border shadow-sm">
      {/* TOP MULTI-STOP GRADIENT BAR */}
      <div
        aria-hidden="true"
        className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600"
      />

      {/* HERO BANNER */}
      <div className="border-border/70 relative overflow-hidden border-b bg-gradient-to-r from-blue-600/[0.09] via-indigo-600/[0.05] to-violet-600/[0.07] px-5 py-6 sm:px-8 sm:py-7">
        {/* DECORATIVE AMBIENT GLOWS */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-gradient-to-br from-blue-500/20 to-violet-500/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-indigo-500/10 blur-3xl"
        />

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-blue-500/25 bg-gradient-to-r from-blue-500/15 to-indigo-500/10 px-3 py-1 text-xs font-bold text-blue-700 dark:text-blue-300">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>CAR-YTH · บัญชีผู้ใช้งาน</span>
            </div>

            <h1 className="text-foreground text-2xl font-extrabold tracking-tight sm:text-3xl">
              ข้อมูลส่วนตัว
            </h1>

            <p className="text-muted-foreground mt-1.5 max-w-2xl text-xs leading-relaxed sm:text-sm">
              จัดการข้อมูลส่วนตัว สังกัดหน่วยงาน รหัสผ่าน
              และรูปโปรไฟล์ของคุณให้เป็นปัจจุบัน
            </p>
          </div>

          {/* HEADER ACTIONS */}
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onReset}
              disabled={isSaving}
              className="border-border bg-background/90 text-foreground hover:bg-muted shadow-2xs backdrop-blur-xs inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border px-4 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 sm:h-11 sm:px-5 sm:text-sm"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>คืนค่าเดิม</span>
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 text-xs font-bold text-white shadow-md shadow-blue-600/25 ring-1 ring-inset ring-white/20 transition-all hover:-translate-y-0.5 hover:from-blue-700 hover:via-indigo-700 hover:to-violet-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 sm:h-11 sm:px-6 sm:text-sm"
            >
              {isSaving ? (
                <LoaderCircle
                  className="h-4 w-4 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <Save className="h-4 w-4" aria-hidden="true" />
              )}

              <span>{isSaving ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* PROFILE SUMMARY & AVATAR */}
      <div className="px-5 py-6 sm:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          {/* AVATAR WITH GRADIENT RING */}
          <div className="relative shrink-0 self-start sm:self-center">
            <div className="rounded-[26px] bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 p-1 shadow-lg shadow-blue-600/15">
              <div className="bg-muted h-26 w-26 relative overflow-hidden rounded-[22px] sm:h-28 sm:w-28">
                {previewImage ? (
                  <Image
                    src={previewImage}
                    alt={fullName || 'รูปโปรไฟล์'}
                    fill
                    unoptimized
                    sizes="112px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-blue-500/15 via-indigo-500/15 to-violet-500/15 text-blue-700 dark:text-blue-300">
                    {initial ? (
                      <span className="text-3xl font-extrabold">{initial}</span>
                    ) : (
                      <UserRound className="h-11 w-11 opacity-75" />
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* CAMERA FLOATING BUTTON */}
            <button
              type="button"
              onClick={handleSelectImage}
              disabled={isSaving}
              className="border-card absolute -bottom-1.5 -right-1.5 flex h-10 w-10 items-center justify-center rounded-xl border-[3px] bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white shadow-md transition hover:scale-105 hover:from-blue-700 hover:to-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
              title="เปลี่ยนรูปโปรไฟล์"
              aria-label="เปลี่ยนรูปโปรไฟล์"
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onImageChange}
              disabled={isSaving}
              className="hidden"
            />
          </div>

          {/* USER IDENTITY & ORG BADGES */}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-foreground truncate text-xl font-extrabold sm:text-2xl">
                {fullName || 'ผู้ใช้งาน'}
              </h2>

              <RoleBadge role={user.statusLevel} />
            </div>

            <div className="text-muted-foreground mt-1.5 flex items-center gap-1.5 text-xs font-semibold sm:text-sm">
              <Briefcase
                className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400"
                aria-hidden="true"
              />
              <span className="truncate">
                {user.positionName?.trim() || 'ไม่ระบุตำแหน่ง'}
              </span>
            </div>

            {/* ORGANIZATION PILLS */}
            <div className="mt-3.5 flex flex-wrap gap-2">
              {user.departmentName && (
                <InfoBadge
                  icon={
                    <Building2
                      className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400"
                      aria-hidden="true"
                    />
                  }
                  text={user.departmentName}
                />
              )}

              {user.systemName && (
                <InfoBadge
                  icon={
                    <Layers
                      className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400"
                      aria-hidden="true"
                    />
                  }
                  text={user.systemName}
                />
              )}
            </div>

            {/* IMAGE UPLOAD TOOLBAR */}
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleSelectImage}
                disabled={isSaving}
                className="border-border bg-background text-foreground shadow-2xs inline-flex h-9 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition hover:border-blue-500/40 hover:bg-gradient-to-r hover:from-blue-500/10 hover:to-indigo-500/10 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:text-blue-300"
              >
                <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>เปลี่ยนรูปโปรไฟล์</span>
              </button>

              {profileFile && (
                <div className="inline-flex items-center gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:text-amber-200">
                  <span className="max-w-44 truncate">{profileFile.name}</span>
                  <button
                    type="button"
                    onClick={onRemoveSelectedImage}
                    disabled={isSaving}
                    aria-label="ยกเลิกรูปที่เลือก"
                    title="ยกเลิกรูปที่เลือก"
                    className="rounded-md p-0.5 text-rose-600 transition hover:bg-rose-500/15 dark:text-rose-400"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}

              <span className="text-muted-foreground text-[11px] font-medium">
                รองรับ JPG, PNG, WEBP ขนาดไม่เกิน 5 MB
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// INFO BADGE
// ============================================================

function InfoBadge({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <span className="border-border/80 text-foreground inline-flex max-w-full items-center gap-1.5 rounded-xl border bg-gradient-to-r from-blue-500/[0.06] to-indigo-500/[0.04] px-3 py-1.5 text-xs font-semibold">
      <span className="shrink-0">{icon}</span>
      <span className="truncate">{text}</span>
    </span>
  );
}

// ============================================================
// ROLE BADGE
// ============================================================

function RoleBadge({ role }: { role: ProfileHeaderUser['statusLevel'] }) {
  const config: Record<
    ProfileHeaderUser['statusLevel'],
    { label: string; className: string }
  > = {
    admin: {
      label: 'ผู้ดูแลระบบ',
      className:
        'border-blue-500/30 bg-gradient-to-r from-blue-500/15 to-indigo-500/15 text-blue-800 dark:text-blue-200',
    },
    member: {
      label: 'สมาชิก / เจ้าหน้าที่',
      className:
        'border-indigo-500/30 bg-gradient-to-r from-indigo-500/15 to-violet-500/15 text-indigo-800 dark:text-indigo-200',
    },
    user: {
      label: 'ผู้ใช้งานทั่วไป',
      className:
        'border-slate-400/30 bg-slate-500/10 text-slate-700 dark:text-slate-300',
    },
  };

  const current = config[role];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${current.className}`}
    >
      <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{current.label}</span>
    </span>
  );
}

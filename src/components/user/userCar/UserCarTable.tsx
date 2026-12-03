'use client';

import { useRouter } from 'next/navigation';
import {
  Database,
  LoaderCircle,
  Pencil,
  SearchX,
  Shield,
  Trash2,
  UserRound,
} from 'lucide-react';

import TimeAgo from '@/components/common/TimeAgo';
import type { UserCarItem } from '@/types/userCarType';
import TableSkeleton from './TableSkeleton';

type UserCarTableProps = {
  data: UserCarItem[];
  isLoading: boolean;

  currentPage: number;
  rowsPerPage: number;

  updatingStatusId: number | null;

  onToggleStatus: (user: UserCarItem) => Promise<void>;
  onDelete: (user: UserCarItem) => void;
};

const thClass =
  'border-b border-border/80 bg-gradient-to-b from-muted/90 to-muted/60 px-4 py-3.5 text-left text-xs font-semibold tracking-wide text-muted-foreground backdrop-blur-md';

const tdClass = 'px-4 py-3.5 align-middle';

export default function UserCarTable({
  data,
  isLoading,
  currentPage,
  rowsPerPage,
  updatingStatusId,
  onToggleStatus,
  onDelete,
}: UserCarTableProps) {
  const router = useRouter();

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[1120px] border-collapse">
        {/* ================= HEADER ================= */}
        <thead className="sticky top-0 z-10 shadow-[0_1px_0_0_var(--border)]">
          <tr>
            <th className={`${thClass} w-14 text-center`}>#</th>
            <th className={`${thClass} min-w-60`}>ผู้ใช้งาน / ตำแหน่ง</th>
            <th className={`${thClass} min-w-44`}>หน่วยงาน</th>
            <th className={`${thClass} min-w-44`}>ระบบที่ดูแล</th>
            <th className={`${thClass} w-32`}>สถานะ</th>
            <th className={`${thClass} w-28`}>ระดับสิทธิ์</th>
            <th className={`${thClass} w-36`}>อัปเดตล่าสุด</th>
            <th className={`${thClass} w-36 text-right`}>จัดการ</th>
          </tr>
        </thead>

        {/* ================= BODY ================= */}
        <tbody className="divide-border/70 divide-y">
          {isLoading ? (
            <TableSkeleton rows={Math.min(rowsPerPage, 5)} />
          ) : data.length === 0 ? (
            <EmptyRow />
          ) : (
            data.map((user, index) => (
              <UserRow
                key={user.id}
                user={user}
                rowNumber={(currentPage - 1) * rowsPerPage + index + 1}
                isUpdating={updatingStatusId === user.id}
                onToggleStatus={() => onToggleStatus(user)}
                onEdit={() => router.push(`/users/user-car/edit/${user.id}`)}
                onDelete={() => onDelete(user)}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

/* =========================================================
   USER ROW
========================================================= */

type UserRowProps = {
  user: UserCarItem;
  rowNumber: number;
  isUpdating: boolean;

  onToggleStatus: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

function UserRow({
  user,
  rowNumber,
  isUpdating,
  onToggleStatus,
  onEdit,
  onDelete,
}: UserRowProps) {
  const isActive = user.status === 'active';
  const fullName =
    `${user.prefix ?? ''} ${user.firstName ?? ''} ${user.lastName ?? ''}`.trim();

  return (
    <tr className="group transition-colors duration-150 hover:bg-gradient-to-r hover:from-blue-500/[0.04] hover:via-indigo-500/[0.02] hover:to-transparent">
      {/* NUMBER */}
      <td className={`${tdClass} text-center`}>
        <span className="border-border/60 bg-muted/60 text-muted-foreground inline-flex h-7 min-w-7 items-center justify-center rounded-lg border px-1.5 text-xs font-semibold tabular-nums transition-colors group-hover:border-blue-500/35 group-hover:bg-blue-500/10 group-hover:text-blue-700 dark:group-hover:text-blue-300">
          {rowNumber}
        </span>
      </td>

      {/* USER */}
      <td className={tdClass}>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/15 to-indigo-500/15 text-blue-700 ring-1 ring-inset ring-blue-500/25 dark:text-blue-300">
            <UserRound className="h-5 w-5" aria-hidden="true" />
          </div>

          <div className="min-w-0">
            <p
              className="text-foreground truncate text-sm font-bold"
              title={fullName}
            >
              {fullName || '-'}
            </p>

            <p className="text-muted-foreground mt-0.5 truncate text-xs">
              ตำแหน่ง:{' '}
              <span className="font-medium">{user.positionName || '-'}</span>
            </p>

            {user.userCode && (
              <p className="text-muted-foreground mt-0.5 text-[10px] tabular-nums">
                รหัสผู้ใช้งาน:{' '}
                <span className="font-semibold">{user.userCode}</span>
              </p>
            )}
          </div>
        </div>
      </td>

      {/* DEPARTMENT */}
      <td className={tdClass}>
        <span className="text-foreground/90 line-clamp-2 text-xs font-medium">
          {user.departmentName || '-'}
        </span>
      </td>

      {/* SYSTEM */}
      <td className={tdClass}>
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/25 bg-gradient-to-r from-sky-500/10 to-blue-500/10 px-2.5 py-1 text-xs font-semibold text-sky-800 dark:border-sky-400/25 dark:text-sky-200">
          <Database
            className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400"
            aria-hidden="true"
          />
          <span className="whitespace-nowrap">
            {user.systemName || 'ไม่กำหนด'}
          </span>
        </span>
      </td>

      {/* STATUS */}
      <td className={tdClass}>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleStatus}
            disabled={isUpdating}
            className="inline-flex items-center gap-2 disabled:cursor-wait disabled:opacity-70"
            role="switch"
            aria-checked={isActive}
            aria-label={isActive ? 'ปิดการใช้งานบัญชี' : 'เปิดการใช้งานบัญชี'}
          >
            <span
              className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ${
                isActive
                  ? 'shadow-2xs bg-gradient-to-r from-emerald-500 to-teal-500 shadow-emerald-500/25'
                  : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-300 ${
                  isActive ? 'translate-x-5.5' : 'translate-x-0.5'
                }`}
              />
            </span>
          </button>

          {isUpdating ? (
            <LoaderCircle className="h-3.5 w-3.5 animate-spin text-blue-600" />
          ) : (
            <span
              className={`text-[11px] font-semibold ${
                isActive
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : 'text-muted-foreground'
              }`}
            >
              {isActive ? 'ใช้งาน' : 'ปิดใช้งาน'}
            </span>
          )}
        </div>
      </td>

      {/* ROLE */}
      <td className={tdClass}>
        <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-violet-500/25 bg-gradient-to-r from-violet-500/15 to-purple-500/15 px-2.5 py-0.5 text-[11px] font-bold text-violet-800 dark:text-violet-200">
          <Shield className="h-3 w-3" aria-hidden="true" />
          {user.statusLevel}
        </span>
      </td>

      {/* UPDATED */}
      <td className={tdClass}>
        {user.updatedAt ? (
          <TimeAgo
            value={user.updatedAt}
            className="inline-flex whitespace-nowrap rounded-lg border border-indigo-500/20 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-semibold text-indigo-800 dark:text-indigo-200"
          />
        ) : (
          <span className="text-muted-foreground text-xs">-</span>
        )}
      </td>

      {/* ACTION */}
      <td className={tdClass}>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onEdit}
            className="group/btn inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-blue-500/25 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 px-3 text-xs font-semibold text-blue-800 transition-all hover:border-blue-500/45 hover:from-blue-500/20 hover:to-indigo-500/20 dark:border-blue-400/25 dark:text-blue-200"
          >
            <Pencil
              className="h-3.5 w-3.5 transition-transform group-hover/btn:rotate-6"
              aria-hidden="true"
            />
            แก้ไข
          </button>

          <button
            type="button"
            onClick={onDelete}
            title="ลบผู้ใช้งาน"
            aria-label="ลบผู้ใช้งาน"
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
}

/* =========================================================
   EMPTY
========================================================= */

function EmptyRow() {
  return (
    <tr>
      <td colSpan={8} className="px-5 py-16 text-center">
        <div className="h-13 w-13 mx-auto mb-3 flex items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/15 to-indigo-500/15 text-blue-600 ring-1 ring-inset ring-blue-500/25 dark:text-blue-400">
          <SearchX className="h-6 w-6" aria-hidden="true" />
        </div>

        <p className="text-foreground text-sm font-semibold">
          ไม่พบข้อมูลผู้ใช้งานคนขับรถ
        </p>

        <p className="text-muted-foreground mt-1 text-xs">
          ลองเปลี่ยนคำค้นหาหรือตัวกรองสถานะใหม่อีกครั้ง
        </p>
      </td>
    </tr>
  );
}

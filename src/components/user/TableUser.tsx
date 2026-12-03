'use client';

import axios from 'axios';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  Building2,
  Database,
  LoaderCircle,
  Pencil,
  SearchX,
  Shield,
  Sparkles,
  Trash2,
  UserRound,
  Users,
} from 'lucide-react';
import { toast } from 'react-toastify';

import { Modal } from '../ui/modal';
import { useModal } from '@/hooks/useModal';
import TimeAgo from '../common/TimeAgo';
import UserHeader from './UserHeader';
import TablePagination from '@/components/common/TablePagination';
import api from '@/lib/axios';

type UserStatus = 'active' | 'inactive';
type UserLevel = 'user' | 'member' | 'admin';

type User = {
  id: number;
  cid: string;
  prefix: string;
  firstName: string;
  lastName: string;
  fullName: string;
  phone: string;

  status: UserStatus;
  statusLevel: UserLevel;

  depId: number;
  departmentName: string | null;

  psId: number;
  positionName: string | null;

  systemId: number;
  systemName: string | null;

  createdAt?: string;
  updatedAt?: string;
};

const API_URL = '/api/users';

const thClass =
  'border-b border-border/80 bg-gradient-to-b from-muted/90 to-muted/60 px-4 py-3.5 text-left text-xs font-semibold tracking-wide text-muted-foreground backdrop-blur-md';

const tdClass = 'px-4 py-3.5 align-middle';

function getTableScrollHeightClass(
  rowsPerPage: number,
  visibleCount: number,
  isLoading: boolean,
): string {
  const baseMinHeight = 'min-h-[380px] xl:min-h-[420px]';

  if (
    isLoading ||
    visibleCount === 0 ||
    rowsPerPage <= 10 ||
    visibleCount <= 10
  ) {
    return `${baseMinHeight} overflow-x-auto overflow-y-visible`;
  }

  if (rowsPerPage <= 50) {
    return `${baseMinHeight} max-h-[72vh] overflow-x-auto overflow-y-auto`;
  }

  return `${baseMinHeight} max-h-[78vh] overflow-x-auto overflow-y-auto`;
}

export default function TableUser() {
  const router = useRouter();
  const { isOpen, openModal, closeModal } = useModal();

  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | UserStatus>('all');

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [updatingStatusId, setUpdatingStatusId] = useState<number | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  const fetchUsers = useCallback(async (silent = false) => {
    try {
      if (!silent) {
        setIsLoading(true);
      }

      const response = await api.get(API_URL, {
        params: {
          _t: Date.now(),
        },
        headers: {
          'Cache-Control': 'no-cache',
          Pragma: 'no-cache',
        },
      });

      const userData = Array.isArray(response.data?.data)
        ? response.data.data
        : [];

      setUsers(userData);
    } catch (error) {
      console.error('โหลดข้อมูลผู้ใช้ไม่สำเร็จ:', error);
      if (!silent) {
        setUsers([]);
        toast.error('ไม่สามารถโหลดข้อมูลผู้ใช้ได้');
      }
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void fetchUsers(false);
  }, [fetchUsers]);

  // คำนวณสถิติจากรายการที่ค้นหา (ก่อนกรองสถานะ เพื่อให้คลิกสลับการ์ด KPI ได้สะดวก)
  const searchMatchedUsers = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return users;

    return users.filter(
      (user) =>
        user.cid?.toLowerCase().includes(keyword) ||
        user.prefix?.toLowerCase().includes(keyword) ||
        user.firstName?.toLowerCase().includes(keyword) ||
        user.lastName?.toLowerCase().includes(keyword) ||
        user.fullName?.toLowerCase().includes(keyword) ||
        user.phone?.toLowerCase().includes(keyword) ||
        user.departmentName?.toLowerCase().includes(keyword) ||
        user.positionName?.toLowerCase().includes(keyword) ||
        user.systemName?.toLowerCase().includes(keyword),
    );
  }, [users, search]);

  const filteredUsers = useMemo(() => {
    if (statusFilter === 'all') return searchMatchedUsers;
    return searchMatchedUsers.filter((user) => user.status === statusFilter);
  }, [searchMatchedUsers, statusFilter]);

  const countActive = useMemo(
    () => searchMatchedUsers.filter((user) => user.status === 'active').length,
    [searchMatchedUsers],
  );

  const countInactive = useMemo(
    () =>
      searchMatchedUsers.filter((user) => user.status === 'inactive').length,
    [searchMatchedUsers],
  );

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / rowsPerPage));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);

  const paginatedUsers = useMemo(() => {
    const start = (safeCurrentPage - 1) * rowsPerPage;
    return filteredUsers.slice(start, start + rowsPerPage);
  }, [filteredUsers, safeCurrentPage, rowsPerPage]);

  const scrollContainerHeightClass = getTableScrollHeightClass(
    rowsPerPage,
    paginatedUsers.length,
    isLoading,
  );

  const handleOpenDeleteModal = (user: User) => {
    setSelectedUser(user);
    openModal();
  };

  const handleCloseDeleteModal = () => {
    if (deleting) return;
    closeModal();
    setSelectedUser(null);
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;

    try {
      setDeleting(true);

      await api.delete('/api/users/del', {
        params: {
          id: selectedUser.id,
        },
        withCredentials: true,
      });

      setUsers((previous) =>
        previous.filter((user) => user.id !== selectedUser.id),
      );

      toast.success('ลบข้อมูลผู้ใช้เรียบร้อยแล้ว');

      closeModal();
      setSelectedUser(null);
    } catch (error) {
      console.error('Delete user error:', error);

      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message || 'ไม่สามารถลบข้อมูลผู้ใช้ได้',
        );
      } else {
        toast.error('เกิดข้อผิดพลาดระหว่างลบข้อมูล');
      }
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleStatus = async (targetUser: User) => {
    if (updatingStatusId !== null) return;

    const previousStatus = targetUser.status;
    const nextStatus: UserStatus =
      previousStatus === 'active' ? 'inactive' : 'active';

    setUsers((previousUsers) =>
      previousUsers.map((user) =>
        user.id === targetUser.id
          ? {
              ...user,
              status: nextStatus,
              updatedAt: new Date().toISOString(),
            }
          : user,
      ),
    );

    try {
      setUpdatingStatusId(targetUser.id);

      const response = await api.patch(
        '/api/users/status',
        {
          id: targetUser.id,
          status: nextStatus,
        },
        {
          withCredentials: true,
        },
      );

      const updatedUser = response.data?.data;

      setUsers((previousUsers) =>
        previousUsers.map((user) =>
          user.id === targetUser.id
            ? {
                ...user,
                status:
                  updatedUser?.status === 'inactive'
                    ? 'inactive'
                    : updatedUser?.status === 'active'
                      ? 'active'
                      : nextStatus,
                updatedAt:
                  updatedUser?.updatedAt ??
                  updatedUser?.updated_at ??
                  user.updatedAt,
              }
            : user,
        ),
      );

      toast.success(
        nextStatus === 'active'
          ? 'เปิดใช้งานบัญชีเรียบร้อยแล้ว'
          : 'ปิดใช้งานบัญชีเรียบร้อยแล้ว',
      );
    } catch (error) {
      console.error('Update user status error:', error);

      setUsers((previousUsers) =>
        previousUsers.map((user) =>
          user.id === targetUser.id
            ? {
                ...user,
                status: previousStatus,
                updatedAt: targetUser.updatedAt,
              }
            : user,
        ),
      );

      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message || 'ไม่สามารถอัปเดตสถานะผู้ใช้งานได้',
        );
      } else {
        toast.error('เกิดข้อผิดพลาดระหว่างอัปเดตสถานะ');
      }
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const handleImportExcel = async (file: File) => {
    if (isImporting) return;

    try {
      setIsImporting(true);

      const formData = new FormData();
      formData.append('file', file);

      const response = await api.post('/api/users/import', formData);

      const { imported = 0, skipped = 0 } = response.data;

      if (imported > 0) {
        toast.success(
          `นำเข้าสำเร็จ ${imported.toLocaleString('th-TH')} รายการ` +
            (skipped > 0
              ? ` • ข้าม ${skipped.toLocaleString('th-TH')} รายการ`
              : ''),
        );
      } else {
        toast.info(
          `ไม่มีข้อมูลใหม่ • ข้าม ${skipped.toLocaleString('th-TH')} รายการ`,
        );
      }

      await fetchUsers(true);
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message || 'ไม่สามารถนำเข้าข้อมูลได้',
        );
        return;
      }

      toast.error('เกิดข้อผิดพลาดในการนำเข้าข้อมูล');
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <>
      <div className="relative mx-auto w-full max-w-[1600px] space-y-6">
        {/* SUBTLE AMBIENT BACKDROP */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-16 -z-10 mx-auto h-72 max-w-5xl rounded-full bg-gradient-to-r from-blue-500/[0.04] via-indigo-500/[0.04] to-violet-500/[0.04] blur-3xl"
        />

        {/* HEADER (ใช้ Card ของ UserHeader โดยตรง ไม่ซ้อนกรอบ) */}
        <UserHeader
          search={search}
          onSearchChange={(value) => {
            setSearch(value);
            setCurrentPage(1);
          }}
          statusFilter={statusFilter}
          onStatusFilterChange={(value) => {
            setStatusFilter(value);
            setCurrentPage(1);
          }}
          totalUsers={searchMatchedUsers.length}
          countActive={countActive}
          countInactive={countInactive}
          onImportExcel={handleImportExcel}
          isImporting={isImporting}
        />

        {/* ================= TABLE SECTION ================= */}
        <section className="border-border/80 bg-card relative flex min-w-0 flex-col overflow-hidden rounded-2xl border shadow-sm transition-all duration-300">
          {/* TOP GRADIENT ACCENT LINE */}
          <div
            aria-hidden="true"
            className="h-1 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600"
          />

          {/* TABLE SECTION HEADER */}
          <div className="border-border/80 flex flex-wrap items-center justify-between gap-3 border-b bg-gradient-to-r from-blue-500/[0.06] via-indigo-500/[0.03] to-transparent px-4 py-3.5 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white shadow-md shadow-blue-600/20 ring-1 ring-inset ring-white/25">
                <Users className="h-5 w-5" aria-hidden="true" />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-900 bg-clip-text text-sm font-extrabold tracking-tight text-transparent sm:text-base dark:from-white dark:via-blue-100 dark:to-indigo-200">
                    ตารางรายชื่อผู้ดูแลระบบและสิทธิ์การใช้งาน
                  </h2>

                  <span className="shadow-2xs hidden items-center gap-1 rounded-full border border-blue-500/25 bg-gradient-to-r from-blue-500/15 to-indigo-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-blue-800 sm:inline-flex dark:border-blue-400/25 dark:text-blue-200">
                    <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                    บัญชี & สิทธิ์เข้าถึง
                  </span>
                </div>

                <p className="text-muted-foreground text-xs">
                  ตรวจสอบตำแหน่ง หน่วยงาน ระบบที่รับผิดชอบ
                  และเปิด-ปิดสถานะการใช้งาน
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="border-border/70 bg-background/80 text-muted-foreground hidden rounded-xl border px-3 py-1.5 text-xs font-medium tabular-nums sm:inline-flex">
                หน้าละ{' '}
                <strong className="mx-1 text-blue-700 dark:text-blue-300">
                  {rowsPerPage}
                </strong>{' '}
                รายการ
              </span>

              <div className="shadow-2xs inline-flex items-center gap-2 rounded-xl border border-blue-500/25 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 px-3 py-1.5 text-xs font-semibold">
                <span className="h-2 w-2 rounded-full bg-blue-600" />
                <span className="text-muted-foreground">แสดงผล</span>
                <span className="tabular-nums text-blue-700 dark:text-blue-300">
                  {isLoading
                    ? '...'
                    : filteredUsers.length.toLocaleString('th-TH')}
                </span>
                <span className="text-muted-foreground">รายการ</span>
              </div>
            </div>
          </div>

          {/* ================= DESKTOP TABLE ================= */}
          <div className="hidden flex-1 xl:block">
            <div
              className={`w-full transition-all duration-300 ${scrollContainerHeightClass}`}
            >
              <table className="w-full min-w-[1120px] border-collapse">
                <thead className="sticky top-0 z-10 shadow-[0_1px_0_0_var(--border)]">
                  <tr>
                    <th className={`${thClass} w-14 text-center`}>#</th>
                    <th className={`${thClass} min-w-60`}>
                      ผู้ใช้งาน / ตำแหน่ง
                    </th>
                    <th className={`${thClass} min-w-44`}>หน่วยงาน</th>
                    <th className={`${thClass} min-w-44`}>ระบบที่ดูแล</th>
                    <th className={`${thClass} w-32`}>สถานะ</th>
                    <th className={`${thClass} w-28`}>ระดับสิทธิ์</th>
                    <th className={`${thClass} w-36`}>อัปเดตล่าสุด</th>
                    <th className={`${thClass} w-36 text-right`}>จัดการ</th>
                  </tr>
                </thead>

                <tbody className="divide-border/70 divide-y">
                  {isLoading ? (
                    <DesktopSkeletonRows rows={Math.min(rowsPerPage, 5)} />
                  ) : paginatedUsers.length === 0 ? (
                    <EmptyTableRow />
                  ) : (
                    paginatedUsers.map((user, index) => {
                      const rowNumber =
                        (safeCurrentPage - 1) * rowsPerPage + index + 1;
                      const fullName =
                        `${user.prefix ?? ''}${user.firstName ?? ''} ${user.lastName ?? ''}`.trim();

                      return (
                        <tr
                          key={user.id}
                          className="group transition-colors duration-150 hover:bg-gradient-to-r hover:from-blue-500/[0.04] hover:via-indigo-500/[0.02] hover:to-transparent"
                        >
                          {/* INDEX */}
                          <td className={`${tdClass} text-center`}>
                            <span className="border-border/60 bg-muted/60 text-muted-foreground inline-flex h-7 min-w-7 items-center justify-center rounded-lg border px-1.5 text-xs font-semibold tabular-nums transition-colors group-hover:border-blue-500/35 group-hover:bg-blue-500/10 group-hover:text-blue-700 dark:group-hover:text-blue-300">
                              {rowNumber}
                            </span>
                          </td>

                          {/* USER INFO */}
                          <td className={tdClass}>
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/15 to-indigo-500/15 text-blue-700 ring-1 ring-inset ring-blue-500/25 dark:text-blue-300">
                                <UserRound
                                  className="h-5 w-5"
                                  aria-hidden="true"
                                />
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
                                  <span className="font-medium">
                                    {user.positionName || '-'}
                                  </span>
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* DEPARTMENT */}
                          <td className={tdClass}>
                            <div className="flex items-center gap-1.5 text-xs font-medium">
                              <Building2
                                className="h-3.5 w-3.5 shrink-0 text-indigo-500"
                                aria-hidden="true"
                              />
                              <span className="text-foreground/90 line-clamp-2">
                                {user.departmentName || '-'}
                              </span>
                            </div>
                          </td>

                          {/* SYSTEM */}
                          <td className={tdClass}>
                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/25 bg-gradient-to-r from-sky-500/10 to-blue-500/10 px-2.5 py-1 text-xs font-semibold text-sky-800 dark:border-sky-400/25 dark:text-sky-200">
                              <Database
                                className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400"
                                aria-hidden="true"
                              />
                              <span className="truncate">
                                {user.systemName || 'ไม่กำหนด'}
                              </span>
                            </span>
                          </td>

                          {/* STATUS SWITCH */}
                          <td className={tdClass}>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleStatus(user)}
                                disabled={updatingStatusId === user.id}
                                className="inline-flex items-center gap-2 disabled:cursor-wait disabled:opacity-70"
                                role="switch"
                                aria-checked={user.status === 'active'}
                                aria-label={
                                  user.status === 'active'
                                    ? 'ปิดการใช้งานบัญชี'
                                    : 'เปิดการใช้งานบัญชี'
                                }
                              >
                                <span
                                  className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ${
                                    user.status === 'active'
                                      ? 'shadow-xs bg-gradient-to-r from-emerald-500 to-teal-500 shadow-emerald-500/25'
                                      : 'bg-slate-300 dark:bg-slate-700'
                                  }`}
                                >
                                  <span
                                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-300 ${
                                      user.status === 'active'
                                        ? 'translate-x-5.5'
                                        : 'translate-x-0.5'
                                    }`}
                                  />
                                </span>
                              </button>

                              {updatingStatusId === user.id ? (
                                <LoaderCircle className="h-3.5 w-3.5 animate-spin text-blue-600" />
                              ) : (
                                <span
                                  className={`text-[11px] font-semibold ${
                                    user.status === 'active'
                                      ? 'text-emerald-700 dark:text-emerald-300'
                                      : 'text-muted-foreground'
                                  }`}
                                >
                                  {user.status === 'active'
                                    ? 'ใช้งาน'
                                    : 'ปิดใช้งาน'}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* ROLE LEVEL */}
                          <td className={tdClass}>
                            <RoleBadge level={user.statusLevel} />
                          </td>

                          {/* UPDATED AT */}
                          <td className={tdClass}>
                            <TimeAgo
                              value={user.updatedAt}
                              className="inline-flex rounded-lg border border-indigo-500/20 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-semibold text-indigo-800 dark:text-indigo-200"
                            />
                          </td>

                          {/* ACTIONS */}
                          <td className={tdClass}>
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  router.push(`/users/edit/${user.id}`)
                                }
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
                                onClick={() => handleOpenDeleteModal(user)}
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
            ) : paginatedUsers.length === 0 ? (
              <EmptyStatePanel />
            ) : (
              <div className="grid gap-4 p-4 md:grid-cols-2 lg:p-5">
                {paginatedUsers.map((user, index) => {
                  const rowNumber =
                    (safeCurrentPage - 1) * rowsPerPage + index + 1;
                  const fullName =
                    `${user.prefix ?? ''}${user.firstName ?? ''} ${user.lastName ?? ''}`.trim();

                  return (
                    <article
                      key={user.id}
                      className="border-border/80 bg-card shadow-xs group relative flex flex-col justify-between overflow-hidden rounded-2xl border transition-all hover:border-blue-500/40 hover:shadow-md"
                    >
                      <div
                        aria-hidden="true"
                        className="h-1 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600"
                      />

                      <div className="space-y-3.5 p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center rounded-lg bg-gradient-to-r from-blue-500/15 to-indigo-500/15 px-2.5 py-1 text-[11px] font-bold tabular-nums text-blue-800 ring-1 ring-inset ring-blue-500/25 dark:text-blue-200">
                            รายการ #{rowNumber}
                          </span>

                          <RoleBadge level={user.statusLevel} />
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/15 to-indigo-500/15 text-blue-700 ring-1 ring-inset ring-blue-500/25 dark:text-blue-300">
                            <UserRound className="h-5 w-5" aria-hidden="true" />
                          </div>

                          <div className="min-w-0">
                            <p className="text-foreground truncate text-sm font-bold">
                              {fullName || '-'}
                            </p>
                            <p className="text-muted-foreground truncate text-xs">
                              {user.positionName || '-'} •{' '}
                              {user.departmentName || '-'}
                            </p>
                          </div>
                        </div>

                        <div className="border-border/60 bg-muted/20 flex items-center justify-between gap-2 rounded-xl border px-3 py-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-300">
                            <Database className="h-3.5 w-3.5" />
                            {user.systemName || 'ไม่กำหนด'}
                          </span>

                          <TimeAgo
                            value={user.updatedAt}
                            className="text-muted-foreground text-[11px] font-medium"
                          />
                        </div>
                      </div>

                      <div className="border-border/70 bg-muted/25 flex items-center justify-between gap-2 border-t px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(user)}
                          disabled={updatingStatusId === user.id}
                          className="inline-flex items-center gap-2 text-xs font-semibold"
                        >
                          <span
                            className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${
                              user.status === 'active'
                                ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                                : 'bg-slate-300 dark:bg-slate-700'
                            }`}
                          >
                            <span
                              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                                user.status === 'active'
                                  ? 'translate-x-5.5'
                                  : 'translate-x-0.5'
                              }`}
                            />
                          </span>
                          <span>
                            {user.status === 'active' ? 'ใช้งาน' : 'ปิดใช้งาน'}
                          </span>
                        </button>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              router.push(`/users/edit/${user.id}`)
                            }
                            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-blue-500/25 bg-blue-500/10 px-3 text-xs font-semibold text-blue-800 dark:text-blue-200"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            แก้ไข
                          </button>

                          <button
                            type="button"
                            onClick={() => handleOpenDeleteModal(user)}
                            aria-label="ลบผู้ใช้งาน"
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* ================= SHARED PAGINATION FOOTER ================= */}
          <TablePagination
            currentPage={safeCurrentPage}
            totalPages={totalPages}
            rowsPerPage={rowsPerPage}
            totalItems={filteredUsers.length}
            isLoading={isLoading}
            theme="emerald"
            ariaLabel="การแบ่งหน้าตารางผู้ดูแลระบบ"
            onPageChange={setCurrentPage}
            onRowsPerPageChange={(value) => {
              setRowsPerPage(value);
              setCurrentPage(1);
            }}
          />
        </section>
      </div>

      {/* ================= DELETE CONFIRMATION MODAL ================= */}
      <Modal
        isOpen={isOpen}
        onClose={handleCloseDeleteModal}
        className="max-w-md overflow-hidden p-0"
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-rose-500 to-red-600" />

        <div className="p-6 text-center sm:p-7">
          <div className="relative mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-lg shadow-rose-500/25 ring-1 ring-inset ring-white/25">
            <AlertTriangle className="h-7 w-7" aria-hidden="true" />
          </div>

          <h4 className="text-foreground text-lg font-extrabold">
            ยืนยันการลบผู้ใช้งาน
          </h4>

          <p className="text-muted-foreground mt-1 text-xs">
            กรุณาตรวจสอบข้อมูลบัญชีผู้ใช้งานด้านล่างก่อนยืนยันการลบ
          </p>

          {selectedUser && (
            <div className="border-border/80 bg-muted/25 mt-4 rounded-2xl border px-4 py-3.5 text-left">
              <p className="text-foreground text-sm font-bold">
                {selectedUser.prefix}
                {selectedUser.firstName} {selectedUser.lastName}
              </p>

              <div className="text-muted-foreground mt-1.5 space-y-0.5 text-xs tabular-nums">
                <p>CID: {selectedUser.cid || '-'}</p>
                <p>ระบบที่ดูแล: {selectedUser.systemName || '-'}</p>
              </div>
            </div>
          )}

          <p className="mt-3.5 text-xs font-medium text-rose-600 dark:text-rose-400">
            เมื่อยืนยันการลบแล้ว จะไม่สามารถกู้คืนข้อมูลบัญชีนี้ได้
          </p>

          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={handleCloseDeleteModal}
              disabled={deleting}
              className="border-border bg-background text-muted-foreground hover:bg-muted inline-flex h-10 flex-1 items-center justify-center rounded-xl border px-4 text-xs font-semibold transition disabled:opacity-50"
            >
              ยกเลิก
            </button>

            <button
              type="button"
              onClick={handleDeleteUser}
              disabled={deleting}
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-red-600 px-4 text-xs font-bold text-white shadow-md shadow-rose-500/25 transition hover:from-rose-600 hover:to-red-700 disabled:opacity-60"
            >
              {deleting ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  <span>กำลังลบ...</span>
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  <span>ยืนยันการลบ</span>
                </>
              )}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}

// ============================================================
// SUB COMPONENTS
// ============================================================

function RoleBadge({ level }: { level: UserLevel }) {
  const styles: Record<UserLevel, { label: string; className: string }> = {
    admin: {
      label: 'Admin',
      className:
        'border-violet-500/25 bg-gradient-to-r from-violet-500/15 to-purple-500/15 text-violet-800 dark:text-violet-200',
    },
    member: {
      label: 'Member',
      className:
        'border-blue-500/25 bg-gradient-to-r from-blue-500/15 to-indigo-500/15 text-blue-800 dark:text-blue-200',
    },
    user: {
      label: 'User',
      className:
        'border-slate-500/20 bg-slate-500/10 text-slate-700 dark:text-slate-300',
    },
  };

  const badge = styles[level] ?? styles.user;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${badge.className}`}
    >
      <Shield className="h-3 w-3" aria-hidden="true" />
      {badge.label}
    </span>
  );
}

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
              <div className="space-y-1.5">
                <div className="bg-muted h-3.5 w-36 rounded" />
                <div className="bg-muted h-3 w-24 rounded" />
              </div>
            </div>
          </td>
          <td className={tdClass}>
            <div className="bg-muted h-3.5 w-28 rounded" />
          </td>
          <td className={tdClass}>
            <div className="bg-muted h-6 w-28 rounded-lg" />
          </td>
          <td className={tdClass}>
            <div className="bg-muted h-6 w-16 rounded-full" />
          </td>
          <td className={tdClass}>
            <div className="bg-muted h-6 w-16 rounded-full" />
          </td>
          <td className={tdClass}>
            <div className="bg-muted h-6 w-20 rounded-lg" />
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
          <div className="bg-muted/70 h-12 rounded-xl" />
          <div className="bg-muted/70 h-10 rounded-xl" />
          <div className="bg-muted h-9 rounded-xl" />
        </div>
      ))}
    </div>
  );
}

function EmptyStatePanel() {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
      <div className="h-13 w-13 mb-3 flex items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/15 to-indigo-500/15 text-blue-600 ring-1 ring-inset ring-blue-500/25 dark:text-blue-400">
        <SearchX className="h-6 w-6" aria-hidden="true" />
      </div>
      <p className="text-foreground text-sm font-semibold">
        ไม่พบข้อมูลผู้ใช้งาน
      </p>
      <p className="text-muted-foreground mt-1 max-w-xs text-xs">
        ไม่มีบัญชีผู้ใช้งานที่ตรงกับคำค้นหาหรือสถานะที่เลือก
      </p>
    </div>
  );
}

function EmptyTableRow() {
  return (
    <tr>
      <td colSpan={8}>
        <EmptyStatePanel />
      </td>
    </tr>
  );
}

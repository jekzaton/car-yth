'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

import type { CarMaintainItem } from '@/types/carMaintainType';
import MaintainHeader from './MaintainHeader';
import MaintainTable from './MaintainTable';
import MaintainModal from './MaintainModal';
import MaintainDeleteModal from './MaintainDeleteModal';
import { normalizeDate } from '@/utils/formatters';
import api from '@/lib/axios';

type ApiResponse = {
  success?: boolean;
  total?: number;
  data?: CarMaintainItem[];
};

export default function ListMaintain() {
  const [data, setData] = useState<CarMaintainItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CarMaintainItem | null>(null);

  const [deleteItem, setDeleteItem] = useState<CarMaintainItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // =========================================================
  // FETCH DATA (รองรับ Silent Background Refresh)
  // =========================================================

  const fetchMaintain = useCallback(async (silent = false) => {
    try {
      if (!silent) {
        setIsLoading(true);
      }

      const response = await api.get<ApiResponse>('/api/cars/car-maintain', {
        params: {
          _t: Date.now(),
        },
        headers: {
          'Cache-Control': 'no-cache',
          Pragma: 'no-cache',
        },
      });

      setData(Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) {
      console.error('Load car maintain error:', error);
      if (!silent) {
        setData([]);
        toast.error('ไม่สามารถโหลดข้อมูลการซ่อมบำรุงได้');
      }
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void fetchMaintain(false);

    const handleFocus = () => {
      void fetchMaintain(true);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void fetchMaintain(true);
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [fetchMaintain]);

  // =========================================================
  // FILTER (SEARCH + DATE RANGE)
  // =========================================================

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return data.filter((item) => {
      const searchable = [
        item.carCode,
        item.carBrandSub,
        item.carBrand,
        item.licensePlate,
        item.userCode,
        item.userName,
        item.detailMaintain,
        item.dateMaintain,
        item.priceMaintain,
      ];

      const matchesSearch =
        !keyword ||
        searchable
          .filter((value) => value !== null && value !== undefined)
          .some((value) => String(value).toLowerCase().includes(keyword));

      if (!matchesSearch) {
        return false;
      }

      const maintainDate = normalizeDate(item.dateMaintain);

      if ((startDate || endDate) && !maintainDate) {
        return false;
      }

      if (startDate && maintainDate < startDate) {
        return false;
      }

      if (endDate && maintainDate > endDate) {
        return false;
      }

      return true;
    });
  }, [data, search, startDate, endDate]);

  // =========================================================
  // KPI METRICS
  // =========================================================

  const totalPrice = useMemo(() => {
    return filtered.reduce(
      (sum, item) => sum + Number(item.priceMaintain ?? 0),
      0,
    );
  }, [filtered]);

  const totalCars = useMemo(() => {
    return new Set(filtered.map((item) => item.carCode).filter(Boolean)).size;
  }, [filtered]);

  // =========================================================
  // PAGINATION
  // =========================================================

  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);

  const paginatedData = useMemo(() => {
    const start = (safeCurrentPage - 1) * rowsPerPage;
    return filtered.slice(start, start + rowsPerPage);
  }, [filtered, safeCurrentPage, rowsPerPage]);

  // =========================================================
  // HANDLERS
  // =========================================================

  const handleCreate = () => {
    setEditingItem(null);
    setModalOpen(true);
  };

  const handleEdit = (item: CarMaintainItem) => {
    setEditingItem(item);
    setModalOpen(true);
  };

  const handleDelete = (item: CarMaintainItem) => {
    setDeleteItem(item);
  };

  const handleConfirmDelete = async () => {
    if (!deleteItem || isDeleting) {
      return;
    }

    try {
      setIsDeleting(true);

      const response = await api.delete(
        `/api/cars/car-maintain/${deleteItem.id}`,
      );

      toast.success(response.data?.message || 'ลบข้อมูลซ่อมบำรุงเรียบร้อยแล้ว');

      setDeleteItem(null);
      await fetchMaintain(true);
    } catch (error) {
      console.error('Delete maintain error:', error);

      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message || 'ไม่สามารถลบข้อมูลซ่อมบำรุงได้',
        );
      } else {
        toast.error('เกิดข้อผิดพลาดในการลบข้อมูล');
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingItem(null);
  };

  return (
    <div className="relative mx-auto w-full max-w-[1600px] space-y-6">
      {/* SUBTLE AMBIENT BACKDROP */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-16 -z-10 mx-auto h-72 max-w-5xl rounded-full bg-gradient-to-r from-amber-500/[0.04] via-orange-500/[0.04] to-rose-500/[0.04] blur-3xl"
      />

      {/* HEADER + KPI + FILTERS */}
      <MaintainHeader
        search={search}
        startDate={startDate}
        endDate={endDate}
        total={filtered.length}
        totalCars={totalCars}
        totalPrice={totalPrice}
        isLoading={isLoading}
        onSearchChange={(value) => {
          setSearch(value);
          setCurrentPage(1);
        }}
        onDateChange={(newStartDate, newEndDate) => {
          setStartDate(newStartDate);
          setEndDate(newEndDate);
          setCurrentPage(1);
        }}
        onRefresh={() => {
          void fetchMaintain(false);
        }}
        onCreate={handleCreate}
      />

      {/* TABLE + SHARED PAGINATION */}
      <MaintainTable
        data={paginatedData}
        isLoading={isLoading}
        currentPage={safeCurrentPage}
        rowsPerPage={rowsPerPage}
        totalPages={totalPages}
        totalItems={filtered.length}
        onPageChange={setCurrentPage}
        onRowsPerPageChange={(value) => {
          setRowsPerPage(value);
          setCurrentPage(1);
        }}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* CREATE / EDIT MODAL */}
      <MaintainModal
        isOpen={modalOpen}
        editingItem={editingItem}
        onClose={handleCloseModal}
        onSuccess={async () => {
          await fetchMaintain(true);
        }}
      />

      {/* DELETE CONFIRMATION MODAL */}
      <MaintainDeleteModal
        isOpen={deleteItem !== null}
        item={deleteItem}
        isDeleting={isDeleting}
        onClose={() => {
          if (!isDeleting) {
            setDeleteItem(null);
          }
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

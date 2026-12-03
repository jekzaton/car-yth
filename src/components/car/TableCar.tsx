'use client';

import axios from 'axios';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, LoaderCircle, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';

import { Modal } from '../ui/modal';
import { useModal } from '@/hooks/useModal';
import type { CarItem, CarApiResponse, CarStatus } from '@/types/carType';
import TablePagination from '@/components/common/TablePagination';
import api from '@/lib/axios';
import CarManageHeader from './CarManageHeader';
import CarManageTable from './CarManageTable';

export default function TableCar() {
  const router = useRouter();
  const { isOpen, openModal, closeModal } = useModal();

  const [cars, setCars] = useState<CarItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | CarStatus>('all');

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [selectedCar, setSelectedCar] = useState<CarItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCars = useCallback(async (silent = false) => {
    try {
      if (!silent) {
        setIsLoading(true);
      }

      const res = await api.get<CarApiResponse>('/api/cars', {
        params: {
          _t: Date.now(),
        },
        headers: {
          'Cache-Control': 'no-cache',
          Pragma: 'no-cache',
        },
      });

      const newCars = Array.isArray(res.data.data) ? res.data.data : [];
      setCars(newCars);
    } catch (error) {
      console.error('โหลดข้อมูลรถไม่สำเร็จ:', error);
      if (!silent) {
        setCars([]);
        toast.error('ไม่สามารถโหลดข้อมูลยานพาหนะได้');
      }
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void fetchCars(false);

    const handleFocus = () => {
      void fetchCars(true);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void fetchCars(true);
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [fetchCars]);

  const handleOpenDeleteModal = (car: CarItem) => {
    setSelectedCar(car);
    openModal();
  };

  const handleCloseDeleteModal = () => {
    if (deleting) return;
    closeModal();
    setSelectedCar(null);
  };

  const handleDeleteCar = async () => {
    if (!selectedCar) return;

    try {
      setDeleting(true);

      await api.delete(`/api/cars/${selectedCar.id}`);

      toast.success('ลบข้อมูลรถเรียบร้อยแล้ว');
      closeModal();
      setSelectedCar(null);

      await fetchCars(true);
    } catch (error) {
      console.error('Delete car error:', error);

      if (axios.isAxiosError(error)) {
        toast.error(error.response?.data?.message || 'ไม่สามารถลบข้อมูลรถได้');
      } else {
        toast.error('เกิดข้อผิดพลาดระหว่างลบข้อมูล');
      }
    } finally {
      setDeleting(false);
    }
  };

  const searchMatched = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return cars;

    return cars.filter(
      (car) =>
        (car.carCode ?? '').toLowerCase().includes(keyword) ||
        (car.carBrandSub ?? '').toLowerCase().includes(keyword) ||
        (car.carBrand ?? '').toLowerCase().includes(keyword) ||
        (car.licensePlate ?? '').toLowerCase().includes(keyword),
    );
  }, [cars, search]);

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return searchMatched;
    return searchMatched.filter((car) => car.status === statusFilter);
  }, [searchMatched, statusFilter]);

  const countActive = useMemo(
    () => searchMatched.filter((car) => car.status === 'active').length,
    [searchMatched],
  );

  const countInactive = useMemo(
    () => searchMatched.filter((car) => car.status === 'inactive').length,
    [searchMatched],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);

  const data = useMemo(() => {
    const start = (safeCurrentPage - 1) * rowsPerPage;
    return filtered.slice(start, start + rowsPerPage);
  }, [filtered, safeCurrentPage, rowsPerPage]);

  return (
    <>
      <div className="relative mx-auto w-full max-w-[1600px] space-y-6">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-16 -z-10 mx-auto h-72 max-w-5xl rounded-full bg-gradient-to-r from-blue-500/[0.04] via-indigo-500/[0.04] to-violet-500/[0.04] blur-3xl"
        />

        <CarManageHeader
          total={searchMatched.length}
          search={search}
          statusFilter={statusFilter}
          countActive={countActive}
          countInactive={countInactive}
          onSearchChange={(value) => {
            setSearch(value);
            setCurrentPage(1);
          }}
          onStatusFilterChange={(value) => {
            setStatusFilter(value);
            setCurrentPage(1);
          }}
          onCreate={() => router.push('/cars/create')}
        />

        <section className="border-border/80 bg-card relative flex min-w-0 flex-col overflow-hidden rounded-2xl border shadow-sm transition-all duration-300">
          <div
            aria-hidden="true"
            className="h-1 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600"
          />

          <CarManageTable
            data={data}
            isLoading={isLoading}
            currentPage={safeCurrentPage}
            rowsPerPage={rowsPerPage}
            onEdit={(id) => router.push(`/cars/edit/${id}`)}
            onDelete={handleOpenDeleteModal}
          />

          <TablePagination
            currentPage={safeCurrentPage}
            totalPages={totalPages}
            rowsPerPage={rowsPerPage}
            totalItems={filtered.length}
            isLoading={isLoading}
            theme="emerald"
            ariaLabel="การแบ่งหน้าตารางยานพาหนะ"
            onPageChange={setCurrentPage}
            onRowsPerPageChange={(value) => {
              setRowsPerPage(value);
              setCurrentPage(1);
            }}
          />
        </section>
      </div>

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
            ยืนยันการลบข้อมูลยานพาหนะ
          </h4>

          <p className="text-muted-foreground mt-1 text-xs">
            กรุณาตรวจสอบข้อมูลรถด้านล่างก่อนยืนยันการลบ
          </p>

          {selectedCar && (
            <div className="border-border/80 bg-muted/25 mt-4 rounded-2xl border px-4 py-3.5 text-center">
              <p className="text-foreground text-sm font-bold">
                {[selectedCar.carBrand, selectedCar.carBrandSub]
                  .filter(Boolean)
                  .join(' ') || 'ไม่ระบุข้อมูลรถ'}
              </p>

              {selectedCar.carCode && (
                <p className="text-muted-foreground mt-1 text-xs tabular-nums">
                  รหัสรถ: {selectedCar.carCode}
                </p>
              )}

              {selectedCar.licensePlate && (
                <p className="text-muted-foreground mt-1 text-xs tabular-nums">
                  ทะเบียนรถ: {selectedCar.licensePlate}
                </p>
              )}
            </div>
          )}

          <p className="mt-3.5 text-xs font-medium text-rose-600 dark:text-rose-400">
            เมื่อยืนยันการลบแล้ว จะไม่สามารถกู้คืนข้อมูลได้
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
              onClick={handleDeleteCar}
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

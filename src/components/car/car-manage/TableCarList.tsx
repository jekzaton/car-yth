'use client';

import axios from 'axios';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';

import CarListHeader from './CarListHeader';
import CarBookingTable from './CarBookingTable';

import type { CarBookingItem } from '@/types/bookingCarType';
import { normalizeDate } from '@/utils/formatters';
import api from '@/lib/axios';

export type BookingStatus = 'pending' | 'approved' | 'cancelled';

type BookingListItem = CarBookingItem & {
  departmentName?: string | null;
  departmentPhone?: string | null;
  driverName?: string | null;
  driverPhone?: string | null;
  carName?: string | null;
  carBrandName?: string | null;
};

export default function TableCarList() {
  const router = useRouter();

  const [bookings, setBookings] = useState<BookingListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>(
    'all',
  );
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const fetchBookings = useCallback(async (silent = false) => {
    try {
      if (!silent) {
        setIsLoading(true);
      }

      const response = await api.get('/api/car-bookings/list', {
        params: {
          _t: Date.now(),
        },
        headers: {
          'Cache-Control': 'no-cache',
          Pragma: 'no-cache',
        },
      });

      const items: BookingListItem[] = Array.isArray(response.data?.data)
        ? response.data.data
        : [];

      setBookings(items);
    } catch (error) {
      console.error('โหลดรายการจองรถไม่สำเร็จ:', error);
      if (!silent) {
        setBookings([]);
      }
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void fetchBookings(false);

    const handleFocus = () => {
      void fetchBookings(true);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void fetchBookings(true);
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [fetchBookings]);

  const handleDriverChange = useCallback(
    async (bookingId: number, userCode: string) => {
      const currentBooking = bookings.find(
        (item) => item.bookingId === bookingId,
      );

      if (!currentBooking) return;

      const oldDriver = currentBooking.cUCode ?? '';
      if (oldDriver === userCode) return;

      // Optimistic UI update
      setBookings((prev) =>
        prev.map((item) =>
          item.bookingId === bookingId
            ? {
                ...item,
                cUCode: userCode,
              }
            : item,
        ),
      );

      try {
        const response = await api.patch(
          `/api/car-bookings/${bookingId}/driver`,
          {
            cUCode: userCode,
          },
        );

        toast.success(
          response.data?.message ||
            (userCode
              ? 'บันทึกพนักงานขับรถเรียบร้อยแล้ว'
              : 'ยกเลิกพนักงานขับรถเรียบร้อยแล้ว'),
        );

        // อัปเดตชื่อและเบอร์โทรคนขับล่าสุดแบบเงียบๆ
        void fetchBookings(true);
      } catch (error) {
        console.error('บันทึกคนขับรถไม่สำเร็จ:', error);

        // Rollback
        setBookings((prev) =>
          prev.map((item) =>
            item.bookingId === bookingId
              ? {
                  ...item,
                  cUCode: oldDriver,
                }
              : item,
          ),
        );

        if (axios.isAxiosError(error)) {
          if (error.response?.status === 409) {
            toast.warning(
              error.response.data?.message ||
                'พนักงานขับรถมีรายการเดินทางในช่วงเวลานี้แล้ว',
            );
            return;
          }

          toast.error(
            error.response?.data?.message || 'ไม่สามารถบันทึกพนักงานขับรถได้',
          );
          return;
        }

        toast.error('ไม่สามารถบันทึกพนักงานขับรถได้');
      }
    },
    [bookings, fetchBookings],
  );

  const handleStatusChange = useCallback(
    async (bookingId: number, status: BookingStatus) => {
      const currentBooking = bookings.find(
        (item) => item.bookingId === bookingId,
      );

      if (!currentBooking) return;

      const oldStatus = currentBooking.status;
      if (oldStatus === status) return;

      // Optimistic UI update
      setBookings((prev) =>
        prev.map((item) =>
          item.bookingId === bookingId
            ? {
                ...item,
                status,
              }
            : item,
        ),
      );

      try {
        await api.patch(`/api/car-bookings/${bookingId}/status`, {
          status,
        });

        toast.success('เปลี่ยนสถานะการจองเรียบร้อยแล้ว');
      } catch (error) {
        console.error('เปลี่ยนสถานะไม่สำเร็จ:', error);

        // Rollback
        setBookings((prev) =>
          prev.map((item) =>
            item.bookingId === bookingId
              ? {
                  ...item,
                  status: oldStatus,
                }
              : item,
          ),
        );

        toast.error('ไม่สามารถเปลี่ยนสถานะได้');
      }
    },
    [bookings],
  );

  const dateFilteredBookings = useMemo(() => {
    return bookings.filter((item) => {
      const bookingDate = normalizeDate(item.startDate);
      if (!bookingDate) return false;

      if (dateFrom && dateTo) {
        return bookingDate >= dateFrom && bookingDate <= dateTo;
      }

      if (dateFrom) {
        return bookingDate >= dateFrom;
      }

      if (dateTo) {
        return bookingDate <= dateTo;
      }

      return true;
    });
  }, [bookings, dateFrom, dateTo]);

  const filteredBookings = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return dateFilteredBookings.filter((item) => {
      const searchableValues = [
        item.bookingId,
        item.bookingName,
        item.userCode,
        item.departmentName,
        item.carCode,
        item.carName,
        item.carBrand,
        item.carBrandName,
        item.licensePlate,
        item.typeName,
        item.subject,
        item.destination,
        item.telDep,
        item.phone,
        item.cUCode,
        item.driverName,
      ];

      const matchesSearch =
        !keyword ||
        searchableValues.some((value) =>
          String(value ?? '')
            .toLowerCase()
            .includes(keyword),
        );

      const matchesStatus =
        statusFilter === 'all' || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [dateFilteredBookings, search, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredBookings.length / rowsPerPage),
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const totalByDate = dateFilteredBookings.length;

  const pendingCount = useMemo(
    () =>
      dateFilteredBookings.filter((item) => item.status === 'pending').length,
    [dateFilteredBookings],
  );

  const approvedCount = useMemo(
    () =>
      dateFilteredBookings.filter((item) => item.status === 'approved').length,
    [dateFilteredBookings],
  );

  const cancelledCount = useMemo(
    () =>
      dateFilteredBookings.filter((item) => item.status === 'cancelled').length,
    [dateFilteredBookings],
  );

  const paginatedData = useMemo(() => {
    const start = (safeCurrentPage - 1) * rowsPerPage;
    return filteredBookings.slice(start, start + rowsPerPage);
  }, [filteredBookings, safeCurrentPage, rowsPerPage]);

  return (
    <div className="space-y-5">
      <CarListHeader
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
        dateFrom={dateFrom}
        dateTo={dateTo}
        onDateFromChange={(value) => {
          setDateFrom(value);
          setCurrentPage(1);
        }}
        onDateToChange={(value) => {
          setDateTo(value);
          setCurrentPage(1);
        }}
        onClearDate={() => {
          setDateFrom('');
          setDateTo('');
          setCurrentPage(1);
        }}
        total={totalByDate}
        resultCount={filteredBookings.length}
        pendingCount={pendingCount}
        approvedCount={approvedCount}
        cancelledCount={cancelledCount}
        onCreate={() => router.push('/bookingCar')}
      />

      <CarBookingTable
        data={paginatedData}
        isLoading={isLoading}
        currentPage={safeCurrentPage}
        rowsPerPage={rowsPerPage}
        totalItems={filteredBookings.length}
        onPageChange={setCurrentPage}
        onRowsPerPageChange={(rows) => {
          setRowsPerPage(rows);
          setCurrentPage(1);
        }}
        onDriverChange={handleDriverChange}
        onStatusChange={handleStatusChange}
      />
    </div>
  );
}

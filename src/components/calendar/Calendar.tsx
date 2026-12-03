'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import thLocale from '@fullcalendar/core/locales/th';
import type {
  DatesSetArg,
  EventClickArg,
  EventContentArg,
  EventInput,
} from '@fullcalendar/core';
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CarFront,
  Clock3,
  LoaderCircle,
  MapPin,
  Phone,
  PhoneCall,
  UserRound,
  UsersRound,
  X,
} from 'lucide-react';

import { Modal } from '@/components/ui/modal';
import { useModal } from '@/hooks/useModal';
import api from '@/lib/axios';
import type { BookingCalendarItem } from '@/types/bookingCalendarType';
import { getCarTypeColor } from '@/utils/carTypeColor';
import CalendarHeader from './CalendarHeader';
import BookingListHeader from './BookingListHeader';

type CalendarExtendedProps = {
  bookings: BookingCalendarItem[];
  typeCarId: number;
  typeName: string;
  count: number;
  typeColor: string;
};

type CalendarEvent = EventInput & {
  extendedProps: CalendarExtendedProps;
};

export default function Calendar() {
  const [bookings, setBookings] = useState<BookingCalendarItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBookings, setSelectedBookings] = useState<
    BookingCalendarItem[]
  >([]);
  const [selectedBooking, setSelectedBooking] =
    useState<BookingCalendarItem | null>(null);
  const { isOpen, openModal, closeModal } = useModal();
  const [visibleRange, setVisibleRange] = useState<{
    start: string;
    end: string;
  } | null>(null);

  useEffect(() => {
    const loadCalendar = async () => {
      try {
        setLoading(true);
        const response = await api.get('/api/car-bookings/cdBooking', {
          params: {
            _t: Date.now(),
          },
        });
        const data: BookingCalendarItem[] = Array.isArray(response.data?.data)
          ? response.data.data
          : [];
        setBookings(data);
      } catch (error) {
        console.error('Load calendar error:', error);
        setBookings([]);
      } finally {
        setLoading(false);
      }
    };

    void loadCalendar();
  }, []);

  const events = useMemo<CalendarEvent[]>(() => {
    const groups = new Map<
      string,
      {
        startDate: string;
        endDate: string;
        typeCarId: number;
        typeName: string;
        bookings: BookingCalendarItem[];
      }
    >();

    bookings.forEach((booking) => {
      const startDate = getCalendarDate(booking.startDate);
      const endDate = getCalendarDate(booking.endDate) || startDate;
      if (!startDate) {
        console.warn('Invalid booking date:', booking);
        return;
      }

      const typeCarId = Number(booking.typeCarId ?? booking.typeCar ?? 0);
      const typeName = booking.typeName?.trim() || 'ไม่ระบุประเภทรถ';
      const key = `${startDate}-${endDate}-${typeCarId}`;
      const existing = groups.get(key);

      if (existing) {
        existing.bookings.push(booking);
        return;
      }

      groups.set(key, {
        startDate,
        endDate,
        typeCarId,
        typeName,
        bookings: [booking],
      });
    });

    return Array.from(groups.values()).map((group) => {
      const calendarEnd = addDays(group.endDate, 1);
      return {
        id: `${group.startDate}-${group.endDate}-${group.typeCarId}`,
        title: `${group.typeName} ${group.bookings.length} คัน`,
        start: group.startDate,
        end: calendarEnd,
        allDay: true,
        extendedProps: {
          bookings: group.bookings,
          typeCarId: group.typeCarId,
          typeName: group.typeName,
          count: group.bookings.length,
          typeColor: getCarTypeColor(group.typeCarId),
        },
      };
    });
  }, [bookings]);

  const handleEventClick = (info: EventClickArg) => {
    const eventBookings = info.event.extendedProps
      .bookings as BookingCalendarItem[];
    if (!eventBookings?.length) {
      return;
    }

    setSelectedBookings(eventBookings);
    if (eventBookings.length === 1) {
      setSelectedBooking(eventBookings[0]);
    } else {
      setSelectedBooking(null);
    }
    openModal();
  };

  const handleDatesSet = (info: DatesSetArg) => {
    const start = getCalendarDate(info.view.currentStart);
    const end = getCalendarDate(info.view.currentEnd);
    setVisibleRange({
      start,
      end,
    });
  };

  const visibleBookings = useMemo(() => {
    if (!visibleRange) {
      return bookings;
    }
    return bookings.filter((booking) => {
      const bookingStart = getCalendarDate(booking.startDate);
      const bookingEnd = getCalendarDate(booking.endDate) || bookingStart;
      if (!bookingStart) {
        return false;
      }
      return (
        bookingStart < visibleRange.end && bookingEnd >= visibleRange.start
      );
    });
  }, [bookings, visibleRange]);

  const calendarRef = useRef<FullCalendar | null>(null);
  const calendarContainerRef = useRef<HTMLDivElement | null>(null);
  const [calendarWidth, setCalendarWidth] = useState(1024);

  useEffect(() => {
    const container = calendarContainerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(([entry]) => {
      const width = Math.round(entry.contentRect.width);
      setCalendarWidth((previous) => (previous === width ? previous : width));
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const isMobile = calendarWidth < 640;
  const isTablet = calendarWidth >= 640 && calendarWidth < 1024;

  const handleResetModal = () => {
    closeModal();
    setSelectedBooking(null);
    setSelectedBookings([]);
  };

  return (
    <>
      <div className="relative mx-auto w-full max-w-[1600px]">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-16 -z-10 mx-auto h-72 max-w-5xl rounded-full bg-gradient-to-r from-blue-500/[0.04] via-indigo-500/[0.04] to-violet-500/[0.04] blur-3xl"
        />

        <section className="border-border/80 bg-card overflow-hidden rounded-3xl border shadow-sm">
          {/* TOP GRADIENT ACCENT BAR */}
          <div
            aria-hidden="true"
            className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600"
          />

          {/* HEADER */}
          <CalendarHeader bookings={visibleBookings} />

          {/* CALENDAR BODY */}
          <div
            ref={calendarContainerRef}
            className="flex min-h-0 w-full min-w-0 flex-1 flex-col p-3 sm:p-4 lg:p-6"
          >
            {loading ? (
              <CalendarLoading />
            ) : (
              <div className="custom-calendar border-border/70 bg-card text-foreground flex h-full min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border p-2 sm:p-3">
                <FullCalendar
                  ref={calendarRef}
                  plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                  locale={thLocale}
                  initialView="dayGridMonth"
                  firstDay={0}
                  height="100%"
                  fixedWeekCount={false}
                  showNonCurrentDates={!isMobile}
                  dayMaxEvents={isMobile ? 1 : isTablet ? 2 : 3}
                  stickyHeaderDates={false}
                  expandRows={true}
                  handleWindowResize={true}
                  windowResizeDelay={100}
                  events={events}
                  datesSet={handleDatesSet}
                  eventDisplay="block"
                  displayEventTime={false}
                  eventClick={handleEventClick}
                  eventContent={renderEventContent}
                  nowIndicator={true}
                  headerToolbar={
                    isMobile
                      ? {
                          left: 'prev,next',
                          center: 'title',
                          right: 'today',
                        }
                      : isTablet
                        ? {
                            left: 'prev,next today',
                            center: 'title',
                            right: 'dayGridMonth,timeGridWeek',
                          }
                        : {
                            left: 'prev,next today',
                            center: 'title',
                            right: 'dayGridMonth,timeGridWeek,timeGridDay',
                          }
                  }
                  buttonText={{
                    today: 'วันนี้',
                    month: 'เดือน',
                    week: 'สัปดาห์',
                    day: 'วัน',
                  }}
                  views={{
                    dayGridMonth: {
                      dayMaxEventRows: isMobile ? 2 : isTablet ? 3 : 4,
                    },
                    timeGridWeek: {
                      dayHeaderFormat: {
                        weekday: isMobile ? 'short' : 'long',
                        day: 'numeric',
                        month: 'numeric',
                      },
                    },
                  }}
                />
              </div>
            )}
          </div>
        </section>
      </div>

      {/* DETAIL MODAL */}
      <Modal
        isOpen={isOpen}
        onClose={handleResetModal}
        showCloseButton={false}
        className="max-w-180 overflow-hidden rounded-3xl p-0"
      >
        {selectedBooking ? (
          <BookingDetail
            booking={selectedBooking}
            onBack={
              selectedBookings.length > 1
                ? () => setSelectedBooking(null)
                : undefined
            }
            onClose={handleResetModal}
          />
        ) : selectedBookings.length > 0 ? (
          <BookingList
            bookings={selectedBookings}
            onSelect={setSelectedBooking}
            onClose={handleResetModal}
          />
        ) : null}
      </Modal>
    </>
  );
}

function BookingList({
  bookings,
  onSelect,
  onClose,
}: {
  bookings: BookingCalendarItem[];
  onSelect: (booking: BookingCalendarItem) => void;
  onClose: () => void;
}) {
  const firstBooking = bookings[0];

  return (
    <div className="border-border bg-card flex min-h-[600px] flex-col overflow-hidden rounded-3xl border shadow-sm lg:h-[calc(100dvh-110px)]">
      <BookingListHeader
        typeName={firstBooking?.typeName}
        bookingCount={bookings.length}
        onClose={onClose}
      />

      <div className="bg-muted/20 max-h-[70vh] space-y-3 overflow-y-auto p-4 sm:p-5">
        {bookings.map((booking, index) => (
          <button
            key={booking.bookingId}
            type="button"
            onClick={() => onSelect(booking)}
            className="border-border/80 bg-card shadow-2xs group w-full rounded-2xl border p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/45 hover:bg-gradient-to-r hover:from-blue-500/[0.05] hover:via-indigo-500/[0.03] hover:to-transparent hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <div className="flex items-start gap-4">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${getCarTypeColor(
                  Number(booking.typeCarId ?? booking.typeCar ?? 0),
                )}`}
              >
                <span className="text-sm font-extrabold tabular-nums">
                  {index + 1}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-foreground truncate text-sm font-extrabold tabular-nums">
                      {booking.carCode}
                    </p>
                    <p className="text-muted-foreground mt-0.5 text-xs">
                      {booking.licensePlate
                        ? `ทะเบียน ${booking.licensePlate}`
                        : booking.carCode}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold ${getCarTypeColor(
                      Number(booking.typeCarId ?? booking.typeCar ?? 0),
                    )}`}
                  >
                    {booking.typeName || 'ไม่ระบุประเภท'}
                  </span>
                </div>

                <div className="text-foreground/85 mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                  <div className="flex items-center gap-2">
                    <UserRound
                      className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400"
                      aria-hidden="true"
                    />
                    <span className="truncate font-medium">
                      {booking.bookingName || '-'}
                    </span>
                  </div>

                  <div className="flex min-w-0 items-center gap-2">
                    <Building2
                      className="size-3.5 shrink-0 text-indigo-600 dark:text-indigo-400"
                      aria-hidden="true"
                    />
                    <span className="truncate font-medium">
                      {booking.departmentName?.trim() || 'ไม่ระบุแผนก'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Clock3
                      className="h-3.5 w-3.5 shrink-0 text-violet-600 dark:text-violet-400"
                      aria-hidden="true"
                    />
                    <span className="font-medium tabular-nums">
                      {formatTime(booking.startTime)} -{' '}
                      {formatTime(booking.endTime)} น.
                    </span>
                  </div>

                  <div className="flex items-center gap-2 sm:col-span-2">
                    <MapPin
                      className="h-3.5 w-3.5 shrink-0 text-rose-500"
                      aria-hidden="true"
                    />
                    <span className="truncate">
                      {booking.destination || '-'}
                    </span>
                  </div>
                </div>

                <div className="border-border/70 mt-3 flex items-center justify-between border-t pt-3">
                  <div className="text-muted-foreground flex items-center gap-1.5 text-xs font-semibold tabular-nums">
                    <UsersRound className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{booking.countPeople || 0} คน</span>
                  </div>

                  <span className="text-xs font-bold text-blue-700 transition group-hover:translate-x-0.5 dark:text-blue-300">
                    ดูรายละเอียด →
                  </span>
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function CalendarLoading() {
  return (
    <div className="min-h-140 flex items-center justify-center">
      <div className="text-center">
        <LoaderCircle
          className="mx-auto h-8 w-8 animate-spin text-blue-600"
          aria-hidden="true"
        />
        <p className="text-muted-foreground mt-3 text-sm font-medium">
          กำลังโหลดปฏิทินการใช้รถ...
        </p>
      </div>
    </div>
  );
}

function renderEventContent(eventInfo: EventContentArg) {
  const props = eventInfo.event.extendedProps as CalendarExtendedProps;
  return (
    <div
      className={`shadow-2xs group w-full min-w-0 cursor-pointer overflow-hidden rounded-lg border px-2 py-1.5 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md ${props.typeColor}`}
    >
      <div className="flex min-w-0 items-center gap-1.5">
        <div className="bg-background/70 hidden h-5 w-5 shrink-0 items-center justify-center rounded-md sm:flex">
          <CarFront className="h-3 w-3" aria-hidden="true" />
        </div>
        <span className="min-w-0 flex-1 truncate text-[10px] font-bold sm:text-xs">
          {props.typeName}
        </span>
        <span className="bg-background/80 flex shrink-0 items-center justify-center rounded-md px-1.5 py-0.5 text-[9px] font-extrabold tabular-nums sm:text-[10px]">
          {props.count}
          <span className="ml-0.5 hidden lg:inline">คัน</span>
        </span>
      </div>
    </div>
  );
}

function BookingDetail({
  booking,
  onClose,
  onBack,
}: {
  booking: BookingCalendarItem;
  onClose: () => void;
  onBack?: () => void;
}) {
  const startDate = getCalendarDate(booking.startDate);
  const endDate = getCalendarDate(booking.endDate);
  const typeCarId = Number(booking.typeCarId ?? booking.typeCar ?? 0);

  return (
    <div className="bg-card text-foreground overflow-hidden">
      {/* HEADER */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-700 px-5 py-5 text-white sm:px-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-12 size-40 rounded-full bg-white/10 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 left-1/3 size-32 rounded-full bg-violet-400/20 blur-2xl"
        />

        <div className="relative">
          <div className="mb-4 flex items-center justify-between">
            {onBack ? (
              <button
                type="button"
                onClick={onBack}
                className="bg-white/12 inline-flex h-9 items-center gap-2 rounded-xl border border-white/20 px-3 text-xs font-bold text-white transition hover:bg-white/20"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                <span>ย้อนกลับ</span>
              </button>
            ) : (
              <div />
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดรายละเอียดการจอง"
              className="bg-white/12 flex size-9 items-center justify-center rounded-xl border border-white/20 text-white transition hover:bg-white/20"
            >
              <X className="size-4.5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="size-13 flex shrink-0 items-center justify-center rounded-2xl border border-white/25 bg-white/15 shadow-lg ring-1 ring-inset ring-white/20 backdrop-blur-md">
              <CarFront className="size-6.5" aria-hidden="true" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold text-blue-100">
                รายละเอียดการจองรถราชการ
              </p>
              <h2 className="mt-0.5 truncate text-lg font-extrabold sm:text-xl">
                {booking.carBrandSub || booking.carCode || 'ไม่ระบุชื่อรถ'}
              </h2>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-blue-100">
                <span className="tabular-nums">
                  {booking.licensePlate
                    ? `ทะเบียน ${booking.licensePlate}`
                    : `รหัสรถ ${booking.carCode || '-'}`}
                </span>
                {booking.carCode && (
                  <span className="rounded-md bg-white/15 px-2 py-0.5 font-bold tabular-nums text-white">
                    {booking.carCode}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SCROLLABLE CONTENT */}
      <div className="bg-muted/20 max-h-[75vh] space-y-4 overflow-y-auto p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            <span className="size-2 rounded-full bg-emerald-500" />
            อนุมัติแล้ว
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold ${getCarTypeColor(typeCarId)}`}
          >
            <CarFront className="size-3.5" aria-hidden="true" />
            {booking.typeName || 'ไม่ระบุประเภทรถ'}
          </span>
        </div>

        {/* BOOKER CONTACT CARD */}
        <section className="border-border/80 bg-card shadow-2xs overflow-hidden rounded-2xl border">
          <div className="border-border/70 flex items-center gap-3 border-b bg-gradient-to-r from-blue-500/[0.06] via-indigo-500/[0.03] to-transparent px-4 py-3.5 sm:px-5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/15 to-indigo-500/15 text-blue-700 ring-1 ring-inset ring-blue-500/25 dark:text-blue-300">
              <UserRound className="size-4.5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-foreground text-sm font-extrabold">
                ข้อมูลผู้จองรถ
              </h3>
              <p className="text-muted-foreground text-xs">
                ผู้จอง หน่วยงาน และข้อมูลติดต่อ
              </p>
            </div>
          </div>

          <div className="space-y-4 p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <div className="bg-indigo-500/12 flex size-10 shrink-0 items-center justify-center rounded-xl text-indigo-700 dark:text-indigo-300">
                <UserRound className="size-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-muted-foreground text-xs">ชื่อผู้จอง</p>
                <p className="text-foreground mt-0.5 break-words text-sm font-extrabold">
                  {booking.bookingName || 'ไม่พบข้อมูลชื่อผู้จอง'}
                </p>
                {booking.userCode && (
                  <p className="text-muted-foreground mt-0.5 text-xs tabular-nums">
                    รหัสผู้จอง {booking.userCode}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-blue-500/20 bg-gradient-to-r from-blue-500/[0.08] to-indigo-500/[0.05] p-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-blue-700 dark:text-blue-300">
                <Building2 className="size-4.5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-muted-foreground text-xs">
                  แผนก / หน่วยงานผู้จอง
                </p>
                <p className="text-foreground mt-0.5 break-words text-sm font-bold">
                  {booking.departmentName?.trim() || 'ไม่ระบุแผนก'}
                </p>
              </div>
            </div>

            <div className="border-border/70 grid grid-cols-1 gap-3 border-t pt-3.5 sm:grid-cols-2">
              <div className="bg-muted/30 flex min-w-0 items-start gap-3 rounded-xl p-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                  <PhoneCall className="size-4.5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-muted-foreground text-xs">เบอร์โทรภายใน</p>
                  <p className="text-foreground mt-0.5 break-all text-sm font-extrabold tabular-nums">
                    {booking.telDep || booking.departmentPhone || '-'}
                  </p>
                </div>
              </div>

              <div className="bg-muted/30 flex min-w-0 items-start gap-3 rounded-xl p-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-violet-500/15 text-violet-700 dark:text-violet-300">
                  <Phone className="size-4.5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-muted-foreground text-xs">
                    เบอร์โทรส่วนตัว
                  </p>
                  <p className="text-foreground mt-0.5 break-all text-sm font-extrabold tabular-nums">
                    {booking.phone || '-'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* DATE + TIME */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="border-border/80 bg-card rounded-2xl border p-4">
            <div className="mb-2 flex items-center gap-2 text-blue-700 dark:text-blue-300">
              <CalendarDays className="size-4" aria-hidden="true" />
              <span className="text-xs font-extrabold">วันเดินทาง</span>
            </div>
            <p className="text-foreground text-xs font-bold leading-relaxed sm:text-sm">
              {startDate && endDate
                ? startDate === endDate
                  ? formatThaiDate(startDate)
                  : `${formatThaiDate(startDate)} - ${formatThaiDate(endDate)}`
                : '-'}
            </p>
          </div>

          <div className="border-border/80 bg-card rounded-2xl border p-4">
            <div className="mb-2 flex items-center gap-2 text-indigo-700 dark:text-indigo-300">
              <Clock3 className="size-4" aria-hidden="true" />
              <span className="text-xs font-extrabold">เวลาเดินทาง</span>
            </div>
            <p className="text-foreground text-xs font-bold tabular-nums sm:text-sm">
              {formatTime(booking.startTime)} - {formatTime(booking.endTime)} น.
            </p>
          </div>
        </div>

        {/* TRAVEL DETAILS */}
        <div className="border-border/80 bg-card shadow-2xs overflow-hidden rounded-2xl border">
          <div className="border-border/70 border-b bg-gradient-to-r from-indigo-500/[0.06] via-violet-500/[0.03] to-transparent px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                <MapPin className="size-4" aria-hidden="true" />
              </div>
              <h3 className="text-foreground text-xs font-extrabold">
                รายละเอียดการเดินทาง
              </h3>
            </div>
          </div>

          <div className="space-y-3 p-4">
            <div className="bg-muted/30 rounded-xl p-3">
              <p className="text-muted-foreground text-[11px] font-medium">
                เรื่อง / วัตถุประสงค์
              </p>
              <p className="text-foreground mt-1 whitespace-pre-line text-xs font-bold leading-relaxed sm:text-sm">
                {booking.subject || '-'}
              </p>
            </div>

            <div className="bg-muted/30 rounded-xl p-3">
              <p className="text-muted-foreground text-[11px] font-medium">
                สถานที่ / จุดหมายปลายทาง
              </p>
              <div className="mt-1 flex items-start gap-2">
                <MapPin
                  className="mt-0.5 size-4 shrink-0 text-rose-500"
                  aria-hidden="true"
                />
                <p className="text-foreground whitespace-pre-line text-xs font-bold leading-relaxed sm:text-sm">
                  {booking.destination || '-'}
                </p>
              </div>
            </div>

            <div className="bg-muted/30 rounded-xl p-3">
              <div className="flex items-center gap-2">
                <UsersRound
                  className="size-4 text-blue-700 dark:text-blue-300"
                  aria-hidden="true"
                />
                <p className="text-muted-foreground text-xs font-medium">
                  จำนวนผู้เดินทาง
                </p>
                <span className="text-foreground ml-auto text-xs font-extrabold tabular-nums sm:text-sm">
                  {booking.countPeople ?? 0} คน
                </span>
              </div>

              {booking.listPeople?.trim() && (
                <div className="border-border/70 mt-3 border-t pt-3">
                  <p className="text-muted-foreground mb-1.5 text-[11px] font-semibold">
                    รายชื่อผู้ร่วมเดินทาง
                  </p>
                  <p className="text-foreground whitespace-pre-line text-xs leading-relaxed">
                    {booking.listPeople}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function addDays(dateString: string, days: number): string {
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  const newYear = date.getFullYear();
  const newMonth = String(date.getMonth() + 1).padStart(2, '0');
  const newDay = String(date.getDate()).padStart(2, '0');
  return `${newYear}-${newMonth}-${newDay}`;
}

function getCalendarDate(value: unknown): string {
  if (!value) {
    return '';
  }

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      return '';
    }
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  const raw = String(value).trim();
  const isoMatch = raw.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  }

  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    return '';
  }

  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatTime(value: unknown): string {
  if (!value) {
    return '-';
  }
  const raw = String(value).trim();
  const match = raw.match(/^(\d{1,2}):(\d{2})/);
  if (!match) {
    return raw;
  }
  return `${match[1].padStart(2, '0')}:${match[2]}`;
}

function formatThaiDate(value: unknown): string {
  const dateValue = getCalendarDate(value);
  if (!dateValue) {
    return '-';
  }
  const [year, month, day] = dateValue.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) {
    return '-';
  }
  return new Intl.DateTimeFormat('th-TH', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

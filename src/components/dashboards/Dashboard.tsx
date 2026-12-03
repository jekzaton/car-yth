'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  ChartPie,
  CircleDollarSign,
  Droplets,
  LoaderCircle,
  Sparkles,
  TrendingUp,
  WalletCards,
  Wrench,
} from 'lucide-react';

import DashboardHeader from './DashboardHeader';
import api from '@/lib/axios';

// ============================================================
// TYPES
// ============================================================

type ExpenseSummary = {
  totalOil: number;
  totalMaintain: number;
  grandTotal: number;
  oilCount: number;
  maintainCount: number;
};

type MonthlyExpense = {
  month: string;
  oil: number;
  maintain: number;
};

type DashboardResponse = {
  success: boolean;
  summary: ExpenseSummary;
  monthly: MonthlyExpense[];
};

type DateRange = {
  startDate: string;
  endDate: string;
};

// ============================================================
// HELPERS
// ============================================================

function formatMoney(value: number): string {
  return new Intl.NumberFormat('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function formatCompactMoney(value: number): string {
  return `${new Intl.NumberFormat('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0)} ฿`;
}

function getDefaultDateRange(): DateRange {
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  return {
    startDate: formatDate(firstDay),
    endDate: formatDate(lastDay),
  };
}

function formatMonth(month: string): string {
  const [year, monthNumber] = month.split('-').map(Number);

  if (!year || !monthNumber) {
    return month;
  }

  return new Intl.DateTimeFormat('th-TH', {
    month: 'short',
    year: '2-digit',
  }).format(new Date(year, monthNumber - 1, 1));
}

// ============================================================
// DASHBOARD
// ============================================================

export default function Dashboard() {
  const defaultRange = useMemo(() => getDefaultDateRange(), []);

  const [startDate, setStartDate] = useState(defaultRange.startDate);
  const [endDate, setEndDate] = useState(defaultRange.endDate);
  const [appliedRange, setAppliedRange] = useState<DateRange>(defaultRange);

  const [summary, setSummary] = useState<ExpenseSummary>({
    totalOil: 0,
    totalMaintain: 0,
    grandTotal: 0,
    oilCount: 0,
    maintainCount: 0,
  });

  const [monthly, setMonthly] = useState<MonthlyExpense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await api.get<DashboardResponse>(
        '/api/dashboard/car-expenses',
        {
          params: {
            startDate: appliedRange.startDate,
            endDate: appliedRange.endDate,
          },
        },
      );

      setSummary(
        response.data.summary ?? {
          totalOil: 0,
          totalMaintain: 0,
          grandTotal: 0,
          oilCount: 0,
          maintainCount: 0,
        },
      );

      setMonthly(
        Array.isArray(response.data.monthly) ? response.data.monthly : [],
      );
    } catch (err) {
      console.error('Dashboard error:', err);
      setError('ไม่สามารถโหลดข้อมูล Dashboard ได้');
    } finally {
      setIsLoading(false);
    }
  }, [appliedRange]);

  useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard]);

  const handleApplyDate = () => {
    if (!startDate || !endDate) {
      setError('กรุณาเลือกวันที่เริ่มต้นและวันที่สิ้นสุด');
      return;
    }

    if (startDate > endDate) {
      setError('วันที่เริ่มต้นต้องไม่มากกว่าวันที่สิ้นสุด');
      return;
    }

    setError(null);
    setAppliedRange({
      startDate,
      endDate,
    });
  };

  const handleThisMonth = () => {
    const range = getDefaultDateRange();
    setStartDate(range.startDate);
    setEndDate(range.endDate);
    setError(null);
    setAppliedRange(range);
  };

  const oilPercent =
    summary.grandTotal > 0 ? (summary.totalOil / summary.grandTotal) * 100 : 0;

  const maintainPercent =
    summary.grandTotal > 0
      ? (summary.totalMaintain / summary.grandTotal) * 100
      : 0;

  return (
    <div className="relative mx-auto w-full max-w-[1600px] space-y-6">
      {/* SUBTLE AMBIENT BACKDROP */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-16 -z-10 mx-auto h-80 max-w-6xl rounded-full bg-gradient-to-r from-blue-500/[0.04] via-indigo-500/[0.04] to-violet-500/[0.04] blur-3xl"
      />

      {/* HEADER */}
      <DashboardHeader
        startDate={startDate}
        endDate={endDate}
        isLoading={isLoading}
        error={error}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        onThisMonth={handleThisMonth}
        onApplyDate={handleApplyDate}
        onRefresh={() => void fetchDashboard()}
      />

      {/* KPI GRID */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="ค่าใช้จ่ายทั้งหมด"
          value={summary.grandTotal}
          description="ค่าน้ำมัน + ค่าซ่อมบำรุง"
          icon={<CircleDollarSign className="h-5 w-5" aria-hidden="true" />}
          variant="blue"
          isLoading={isLoading}
        />

        <StatCard
          title="ค่าใช้จ่ายน้ำมัน"
          value={summary.totalOil}
          description={`${summary.oilCount.toLocaleString('th-TH')} รายการ`}
          icon={<Droplets className="h-5 w-5" aria-hidden="true" />}
          variant="amber"
          isLoading={isLoading}
        />

        <StatCard
          title="ค่าซ่อมบำรุง"
          value={summary.totalMaintain}
          description={`${summary.maintainCount.toLocaleString('th-TH')} รายการ`}
          icon={<Wrench className="h-5 w-5" aria-hidden="true" />}
          variant="rose"
          isLoading={isLoading}
        />

        <StatCard
          title="จำนวนรายการ"
          value={summary.oilCount + summary.maintainCount}
          money={false}
          description="รายการค่าใช้จ่ายทั้งหมด"
          icon={<WalletCards className="h-5 w-5" aria-hidden="true" />}
          variant="violet"
          isLoading={isLoading}
        />
      </div>

      {/* CHART GRID (8 + 4 BENTO) */}
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 xl:col-span-8">
          <ExpenseTrendCard data={monthly} isLoading={isLoading} />
        </div>

        <div className="col-span-12 xl:col-span-4">
          <ExpenseBreakdownCard
            summary={summary}
            oilPercent={oilPercent}
            maintainPercent={maintainPercent}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  );
}

// ============================================================
// STAT CARD
// ============================================================

type StatCardProps = {
  title: string;
  value: number;
  description: string;
  icon: ReactNode;
  variant: 'blue' | 'amber' | 'rose' | 'violet';
  isLoading: boolean;
  money?: boolean;
};

function StatCard({
  title,
  value,
  description,
  icon,
  variant,
  isLoading,
  money = true,
}: StatCardProps) {
  const variants = {
    blue: {
      topBar: 'from-blue-600 via-indigo-600 to-violet-600',
      icon: 'bg-gradient-to-br from-blue-500/15 to-indigo-500/15 text-blue-700 ring-1 ring-inset ring-blue-500/25 dark:text-blue-300',
      glow: 'bg-blue-500/10',
      surface: 'from-blue-500/[0.05] via-transparent to-transparent',
    },
    amber: {
      topBar: 'from-amber-500 to-orange-500',
      icon: 'bg-gradient-to-br from-amber-500/15 to-orange-500/15 text-amber-700 ring-1 ring-inset ring-amber-500/25 dark:text-amber-300',
      glow: 'bg-amber-500/10',
      surface: 'from-amber-500/[0.05] via-transparent to-transparent',
    },
    rose: {
      topBar: 'from-orange-500 to-rose-600',
      icon: 'bg-gradient-to-br from-rose-500/15 to-red-500/15 text-rose-700 ring-1 ring-inset ring-rose-500/25 dark:text-rose-300',
      glow: 'bg-rose-500/10',
      surface: 'from-rose-500/[0.05] via-transparent to-transparent',
    },
    violet: {
      topBar: 'from-indigo-600 to-violet-600',
      icon: 'bg-gradient-to-br from-indigo-500/15 to-violet-500/15 text-violet-700 ring-1 ring-inset ring-violet-500/25 dark:text-violet-300',
      glow: 'bg-violet-500/10',
      surface: 'from-violet-500/[0.05] via-transparent to-transparent',
    },
  };

  const style = variants[variant];

  return (
    <div className="border-border/80 bg-card group relative overflow-hidden rounded-3xl border shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg">
      <div
        aria-hidden="true"
        className={`h-1 w-full bg-gradient-to-r ${style.topBar}`}
      />

      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full blur-3xl ${style.glow}`}
      />

      <div className={`relative bg-gradient-to-br ${style.surface} p-5`}>
        <div className="flex items-start justify-between">
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${style.icon}`}
          >
            {icon}
          </div>

          <TrendingUp
            className="text-muted-foreground/40 h-4 w-4"
            aria-hidden="true"
          />
        </div>

        <p className="text-muted-foreground mt-4 text-xs font-semibold">
          {title}
        </p>

        {isLoading ? (
          <div className="bg-muted mt-2 h-8 w-36 animate-pulse rounded-lg" />
        ) : (
          <div className="mt-1 flex items-end gap-1.5">
            {money && (
              <span className="text-muted-foreground mb-1 text-xs font-bold">
                ฿
              </span>
            )}

            <span className="text-foreground text-2xl font-extrabold tabular-nums tracking-tight lg:text-[26px]">
              {money ? formatMoney(value) : value.toLocaleString('th-TH')}
            </span>
          </div>
        )}

        <p className="text-muted-foreground mt-2 text-xs font-medium">
          {description}
        </p>
      </div>
    </div>
  );
}

// ============================================================
// TREND CARD
// ============================================================

function ExpenseTrendCard({
  data,
  isLoading,
}: {
  data: MonthlyExpense[];
  isLoading: boolean;
}) {
  const maxValue = Math.max(
    ...data.flatMap((item) => [item.oil, item.maintain]),
    1,
  );

  return (
    <section className="border-border/80 bg-card flex h-full flex-col overflow-hidden rounded-3xl border shadow-sm">
      <div
        aria-hidden="true"
        className="h-1 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600"
      />

      <div className="border-border/80 flex flex-col gap-3 border-b bg-gradient-to-r from-blue-500/[0.05] via-indigo-500/[0.03] to-transparent px-5 py-4 sm:flex-row sm:items-center sm:justify-between lg:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white shadow-md shadow-blue-600/20">
            <TrendingUp className="h-5 w-5" aria-hidden="true" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-900 bg-clip-text text-sm font-extrabold text-transparent sm:text-base dark:from-white dark:via-blue-100 dark:to-indigo-200">
                แนวโน้มค่าใช้จ่ายรายเดือน
              </h3>

              <span className="hidden items-center gap-1 rounded-full border border-blue-500/20 bg-blue-500/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 sm:inline-flex dark:text-blue-300">
                <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                Monthly Trend
              </span>
            </div>

            <p className="text-muted-foreground text-xs">
              เปรียบเทียบค่าน้ำมันและค่าซ่อมบำรุงแยกตามเดือน
            </p>
          </div>
        </div>

        <div className="text-muted-foreground flex items-center gap-4 text-xs font-semibold">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500" />
            <span>น้ำมัน</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-r from-orange-500 to-rose-600" />
            <span>ซ่อมบำรุง</span>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-end p-5 lg:p-6">
        {isLoading ? (
          <div className="flex h-72 flex-col items-center justify-center gap-2">
            <LoaderCircle
              className="h-7 w-7 animate-spin text-blue-600"
              aria-hidden="true"
            />
            <span className="text-muted-foreground text-xs font-medium">
              กำลังโหลดกราฟแนวโน้ม...
            </span>
          </div>
        ) : data.length === 0 ? (
          <EmptyChart />
        ) : (
          <div className="overflow-x-auto pb-2">
            <div
              className="flex h-72 items-end gap-5"
              style={{
                minWidth: `${Math.max(data.length * 96, 620)}px`,
              }}
            >
              {data.map((item) => {
                const oilHeight = (item.oil / maxValue) * 200;
                const maintainHeight = (item.maintain / maxValue) * 200;

                return (
                  <div
                    key={item.month}
                    className="flex h-full flex-1 flex-col justify-end"
                  >
                    <div className="flex flex-1 items-end justify-center gap-2.5">
                      <div
                        title={`ค่าน้ำมัน ${formatMoney(item.oil)} บาท`}
                        className="shadow-xs w-6 rounded-t-xl bg-gradient-to-t from-amber-500 to-orange-400 transition-all duration-300 hover:opacity-85"
                        style={{
                          height: `${Math.max(
                            oilHeight,
                            item.oil > 0 ? 6 : 0,
                          )}px`,
                        }}
                      />

                      <div
                        title={`ค่าซ่อมบำรุง ${formatMoney(item.maintain)} บาท`}
                        className="shadow-xs w-6 rounded-t-xl bg-gradient-to-t from-rose-600 to-rose-400 transition-all duration-300 hover:opacity-85"
                        style={{
                          height: `${Math.max(
                            maintainHeight,
                            item.maintain > 0 ? 6 : 0,
                          )}px`,
                        }}
                      />
                    </div>

                    <div className="border-border text-muted-foreground mt-3 border-t pt-2 text-center text-xs font-bold">
                      {formatMonth(item.month)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

// ============================================================
// BREAKDOWN CARD
// ============================================================

function ExpenseLegend({
  title,
  percent,
  dotClass,
}: {
  title: string;
  percent: number;
  dotClass: string;
}) {
  return (
    <div className="border-border/80 bg-muted/25 flex items-center justify-between rounded-xl border px-3 py-2.5">
      <div className="flex min-w-0 items-center gap-2">
        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${dotClass}`} />
        <span className="text-muted-foreground truncate text-xs font-semibold">
          {title}
        </span>
      </div>

      <span className="text-foreground ml-2 text-xs font-extrabold tabular-nums">
        {percent.toFixed(1)}%
      </span>
    </div>
  );
}

function ExpenseBreakdownCard({
  summary,
  oilPercent,
  maintainPercent,
  isLoading,
}: {
  summary: ExpenseSummary;
  oilPercent: number;
  maintainPercent: number;
  isLoading: boolean;
}) {
  const hasExpense = summary.grandTotal > 0;
  const safeOilPercent = Math.min(Math.max(oilPercent, 0), 100);

  return (
    <section className="border-border/80 bg-card relative flex h-full flex-col overflow-hidden rounded-3xl border shadow-sm">
      <div
        aria-hidden="true"
        className="h-1 w-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600"
      />

      <div className="border-border/80 relative flex items-start justify-between border-b bg-gradient-to-r from-amber-500/[0.05] via-orange-500/[0.03] to-transparent px-5 py-4 lg:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500/15 to-orange-500/15 text-amber-700 ring-1 ring-inset ring-amber-500/25 dark:text-amber-300">
            <ChartPie className="h-5 w-5" aria-hidden="true" />
          </div>

          <div>
            <h3 className="text-foreground text-sm font-extrabold sm:text-base">
              สัดส่วนค่าใช้จ่าย
            </h3>
            <p className="text-muted-foreground text-xs">
              เปรียบเทียบสัดส่วนตามประเภท
            </p>
          </div>
        </div>

        {!isLoading && (
          <div className="border-border bg-background text-foreground rounded-xl border px-2.5 py-1 text-[11px] font-bold tabular-nums">
            {(summary.oilCount + summary.maintainCount).toLocaleString('th-TH')}{' '}
            รายการ
          </div>
        )}
      </div>

      <div className="relative flex flex-1 flex-col justify-between p-5 lg:p-6">
        {isLoading ? (
          <div className="flex h-80 flex-col items-center justify-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10">
              <LoaderCircle
                className="h-6 w-6 animate-spin text-blue-600"
                aria-hidden="true"
              />
            </div>
            <span className="text-muted-foreground text-xs font-medium">
              กำลังคำนวณสัดส่วนค่าใช้จ่าย...
            </span>
          </div>
        ) : (
          <>
            {/* DONUT */}
            <div className="flex justify-center py-2">
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="absolute inset-4 rounded-full bg-indigo-500/10 blur-2xl"
                />

                <div
                  className="relative flex h-44 w-44 items-center justify-center rounded-full p-3.5 shadow-sm"
                  style={{
                    background: hasExpense
                      ? `conic-gradient(
                          #f59e0b 0% ${safeOilPercent}%,
                          #f43f5e ${safeOilPercent}% 100%
                        )`
                      : 'var(--color-muted)',
                  }}
                >
                  <div className="border-border bg-card flex h-full w-full flex-col items-center justify-center rounded-full border p-2 text-center shadow-inner">
                    <span className="text-muted-foreground text-[10px] font-bold uppercase tracking-wider">
                      รวมทั้งหมด
                    </span>

                    <span className="text-foreground mt-1 line-clamp-1 text-base font-extrabold tabular-nums tracking-tight">
                      {formatCompactMoney(summary.grandTotal)}
                    </span>

                    <div className="mt-1.5 flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      <span className="text-muted-foreground text-[10px] font-medium">
                        ค่าใช้จ่ายรวม
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* LEGEND */}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <ExpenseLegend
                title="ค่าน้ำมัน"
                percent={oilPercent}
                dotClass="bg-amber-500"
              />

              <ExpenseLegend
                title="ค่าซ่อมบำรุง"
                percent={maintainPercent}
                dotClass="bg-rose-500"
              />
            </div>

            <div className="border-border my-4 border-t border-dashed" />

            {/* BREAKDOWN BARS */}
            <div className="space-y-3.5">
              <BreakdownItem
                title="ค่าน้ำมัน"
                value={summary.totalOil}
                percent={oilPercent}
                barClass="bg-gradient-to-r from-amber-400 to-orange-500"
                icon={<Droplets className="h-4 w-4" aria-hidden="true" />}
                iconClass="bg-amber-500/15 text-amber-700 dark:text-amber-300"
              />

              <BreakdownItem
                title="ค่าซ่อมบำรุง"
                value={summary.totalMaintain}
                percent={maintainPercent}
                barClass="bg-gradient-to-r from-rose-500 to-red-600"
                icon={<Wrench className="h-4 w-4" aria-hidden="true" />}
                iconClass="bg-rose-500/15 text-rose-700 dark:text-rose-300"
              />
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function BreakdownItem({
  title,
  value,
  percent,
  barClass,
  icon,
  iconClass,
}: {
  title: string;
  value: number;
  percent: number;
  barClass: string;
  icon: ReactNode;
  iconClass: string;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-lg ${iconClass}`}
          >
            {icon}
          </div>

          <div>
            <p className="text-foreground text-xs font-bold sm:text-sm">
              {title}
            </p>
            <p className="text-muted-foreground text-[11px] tabular-nums">
              {percent.toFixed(1)}%
            </p>
          </div>
        </div>

        <p className="text-foreground text-xs font-extrabold tabular-nums sm:text-sm">
          ฿{formatMoney(value)}
        </p>
      </div>

      <div className="bg-muted h-2 overflow-hidden rounded-full">
        <div
          className={`h-full rounded-full transition-all duration-700 ${barClass}`}
          style={{
            width: `${Math.min(Math.max(percent, 0), 100)}%`,
          }}
        />
      </div>
    </div>
  );
}

function EmptyChart() {
  return (
    <div className="flex h-72 flex-col items-center justify-center text-center">
      <div className="bg-muted text-muted-foreground flex h-12 w-12 items-center justify-center rounded-2xl">
        <TrendingUp className="h-5 w-5" aria-hidden="true" />
      </div>

      <p className="text-foreground mt-3 text-sm font-bold">
        ยังไม่มีข้อมูลค่าใช้จ่าย
      </p>

      <p className="text-muted-foreground mt-1 text-xs">
        ไม่พบข้อมูลในช่วงวันที่ที่เลือก
      </p>
    </div>
  );
}

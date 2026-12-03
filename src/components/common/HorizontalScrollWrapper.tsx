'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

type HorizontalScrollWrapperProps = {
  children: ReactNode;
  heightClassName?: string;
  theme?: 'emerald' | 'amber';
};

export default function HorizontalScrollWrapper({
  children,
  heightClassName = 'min-h-[380px] xl:min-h-[420px]',
  theme = 'emerald',
}: HorizontalScrollWrapperProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const updateScrollButtons = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;

    const maxScrollLeft = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(maxScrollLeft - el.scrollLeft > 4);
  }, []);

  useEffect(() => {
    updateScrollButtons();

    const el = scrollRef.current;
    if (!el) return;

    const resizeObserver = new ResizeObserver(() => {
      updateScrollButtons();
    });

    resizeObserver.observe(el);
    if (el.firstElementChild) {
      resizeObserver.observe(el.firstElementChild);
    }

    window.addEventListener('resize', updateScrollButtons);
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateScrollButtons);
    };
  }, [updateScrollButtons, children]);

  const scrollByStep = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;

    const distance = Math.max(280, Math.round(el.clientWidth * 0.55));
    el.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  const handleMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    // ไม่เริ่มลากถ้าคลิกบนปุ่ม ลิงก์ หรือช่องกรอกข้อมูล
    const target = event.target as HTMLElement;
    if (target.closest('button, a, input, select, textarea, [role="button"]')) {
      return;
    }

    const el = scrollRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;

    isDraggingRef.current = true;
    setIsDragging(true);
    startXRef.current = event.pageX - el.offsetLeft;
    scrollLeftRef.current = el.scrollLeft;
  };

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || !scrollRef.current) return;
    event.preventDefault();
    const x = event.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startXRef.current) * 1.3;
    scrollRef.current.scrollLeft = scrollLeftRef.current - walk;
  };

  const stopDragging = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);
  };

  const activeButtonClass =
    theme === 'amber'
      ? 'hover:border-amber-500/50 hover:bg-amber-500/10 hover:text-amber-700 dark:hover:text-amber-300'
      : 'hover:border-emerald-500/50 hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-300';

  return (
    <div className="relative">
      {/* แถบปุ่มช่วยเลื่อนซ้าย-ขวาด้านบน (แสดงเฉพาะเมื่อตารางล้นแนวนอน) */}
      {(canScrollLeft || canScrollRight) && (
        <div className="border-border/60 bg-muted/30 flex items-center justify-between gap-2 border-b px-4 py-1.5 text-[11px]">
          <span className="text-muted-foreground">
            คลิกค้างแล้วลากบนตาราง หรือกดปุ่มเพื่อเลื่อนดูคอลัมน์ด้านข้าง
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollByStep('left')}
              disabled={!canScrollLeft}
              aria-label="เลื่อนตารางไปทางซ้าย"
              className={`border-border bg-background text-foreground inline-flex h-7 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-semibold transition disabled:pointer-events-none disabled:opacity-40 ${activeButtonClass}`}
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              เลื่อนซ้าย
            </button>

            <button
              type="button"
              onClick={() => scrollByStep('right')}
              disabled={!canScrollRight}
              aria-label="เลื่อนตารางไปทางขวา"
              className={`border-border bg-background text-foreground inline-flex h-7 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-semibold transition disabled:pointer-events-none disabled:opacity-40 ${activeButtonClass}`}
            >
              เลื่อนขวา
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* พื้นที่ตารางที่ลากเลื่อนแนวนอนได้ + Custom Scrollbar หนาขึ้น */}
      <div
        ref={scrollRef}
        onScroll={updateScrollButtons}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={stopDragging}
        onMouseLeave={stopDragging}
        className={`w-full overflow-x-auto overflow-y-auto overscroll-contain transition-all duration-300 [scrollbar-gutter:stable] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 hover:[&::-webkit-scrollbar-thumb]:bg-slate-400 dark:[&::-webkit-scrollbar-thumb]:bg-slate-700 [&::-webkit-scrollbar]:h-2.5 [&::-webkit-scrollbar]:w-2.5 ${heightClassName} ${
          canScrollLeft || canScrollRight
            ? isDragging
              ? 'cursor-grabbing select-none'
              : 'cursor-grab'
            : ''
        }`}
      >
        {children}
      </div>
    </div>
  );
}

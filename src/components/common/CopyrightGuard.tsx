'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { APP_COPYRIGHT } from '@/lib/content';

export default function CopyrightGuard() {
  const containerRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const isRestoringRef = useRef(false);

  const [showWarningModal, setShowWarningModal] = useState(false);
  const [tamperCount, setTamperCount] = useState(0);

  useEffect(() => {
    const triggerTamperAlert = () => {
      if (isRestoringRef.current) return;
      isRestoringRef.current = true;

      // กู้คืนข้อความและสไตล์กลับสู่สภาพเดิมทันที
      if (textRef.current) {
        textRef.current.textContent = APP_COPYRIGHT.signature;
      }

      if (containerRef.current) {
        containerRef.current.removeAttribute('hidden');
        containerRef.current.style.setProperty('display', 'flex', 'important');
        containerRef.current.style.setProperty(
          'visibility',
          'visible',
          'important',
        );
        containerRef.current.style.setProperty('opacity', '1', 'important');
      }

      setTamperCount((prev) => prev + 1);
      setShowWarningModal(true);

      window.setTimeout(() => {
        isRestoringRef.current = false;
      }, 150);
    };

    const verifyIntegrity = () => {
      const container = containerRef.current;
      const textEl = textRef.current;

      if (!container || !textEl || !document.body.contains(container)) {
        triggerTamperAlert();
        return;
      }

      const currentText = textEl.textContent?.trim();
      if (currentText !== APP_COPYRIGHT.signature) {
        triggerTamperAlert();
        return;
      }

      const computed = window.getComputedStyle(container);
      const rect = container.getBoundingClientRect();

      if (
        computed.display === 'none' ||
        computed.visibility === 'hidden' ||
        Number(computed.opacity) < 0.8 ||
        rect.height === 0 ||
        rect.width === 0
      ) {
        triggerTamperAlert();
      }
    };

    const observer = new MutationObserver(() => {
      verifyIntegrity();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['style', 'class', 'hidden'],
    });

    const intervalId = window.setInterval(verifyIntegrity, 1500);

    return () => {
      observer.disconnect();
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <>
      {/* =========================================================
          PREMIUM GLASSMORPHISM FOOTER BAR (แสดงทุกหน้า)
      ========================================================= */}
      <footer
        ref={containerRef}
        data-copyright-guard="protected"
        className="border-border/70 bg-background/80 relative mt-auto flex w-full flex-col items-center justify-center overflow-hidden border-t px-4 py-3.5 backdrop-blur-md"
      >
        {/* TOP SUBTLE GRADIENT HAIRLINE */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/45 to-transparent"
        />

        {/* AMBIENT SOFT GLOW */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-emerald-500/[0.03] via-teal-500/[0.05] to-cyan-500/[0.03]"
        />

        {/* MAIN PILL BADGE */}
        <div className="relative flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-emerald-500/20 bg-gradient-to-r from-white/90 via-emerald-50/60 to-teal-50/70 px-4 py-2 shadow-sm shadow-emerald-950/[0.03] ring-1 ring-inset ring-white/70 transition-all duration-300 hover:border-emerald-500/35 hover:shadow-md hover:shadow-emerald-500/10 dark:border-emerald-400/20 dark:from-slate-900/90 dark:via-emerald-950/35 dark:to-teal-950/35 dark:ring-white/10">
          {/* GRADIENT SHIELD ICON */}
          <div className="shadow-xs flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 text-white shadow-emerald-500/25">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          </div>

          {/* SYSTEM NAME (ซ่อนบนจอมือถือเล็กมาก เพื่อไม่ให้ล้น) */}
          <span className="text-muted-foreground hidden text-[11px] font-medium sm:inline">
            {APP_COPYRIGHT.systemName}
          </span>

          <span
            aria-hidden="true"
            className="bg-border hidden h-3.5 w-px sm:inline-block"
          />

          {/* PROTECTED SIGNATURE */}
          <div className="inline-flex items-center gap-1.5">
            <span
              ref={textRef}
              className="select-none bg-gradient-to-r from-emerald-800 via-teal-700 to-cyan-800 bg-clip-text text-xs font-extrabold tracking-wide text-transparent dark:from-emerald-300 dark:via-teal-200 dark:to-cyan-300"
            >
              {APP_COPYRIGHT.signature}
            </span>

            <span
              title="ได้รับการคุ้มครองลิขสิทธิ์และป้องกันการแก้ไข"
              className="bg-emerald-500/12 inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-500/25 dark:text-emerald-300"
            >
              <Lock className="h-2.5 w-2.5" aria-hidden="true" />
              Protected
            </span>
          </div>
        </div>
      </footer>

      {/* =========================================================
          CYBERCRIME ACT WARNING POP-UP MODAL
      ========================================================= */}
      {showWarningModal && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="cyber-law-warning-title"
          aria-describedby="cyber-law-warning-desc"
          className="animate-in fade-in fixed inset-0 z-[99999] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md duration-200"
        >
          <div className="bg-card relative w-full max-w-lg overflow-hidden rounded-3xl border border-rose-500/30 shadow-2xl shadow-rose-950/30">
            {/* TOP ALERT GRADIENT BAR */}
            <div
              aria-hidden="true"
              className="h-1.5 w-full bg-gradient-to-r from-rose-600 via-red-500 to-amber-500"
            />

            {/* TOP AMBIENT GLOW */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 left-1/2 h-44 w-72 -translate-x-1/2 rounded-full bg-rose-500/15 blur-3xl"
            />

            <div className="relative p-6 sm:p-7">
              {/* MODAL HEADER */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="h-13 w-13 relative flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 via-red-600 to-orange-600 text-white shadow-lg shadow-rose-600/30 ring-1 ring-inset ring-white/25">
                    <ShieldAlert className="h-6 w-6" aria-hidden="true" />
                  </div>

                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/25 bg-rose-500/10 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-rose-600 dark:text-rose-400">
                      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                      {APP_COPYRIGHT.warningBadge}
                    </span>

                    <h3
                      id="cyber-law-warning-title"
                      className="text-foreground mt-1.5 text-base font-extrabold tracking-tight sm:text-lg"
                    >
                      {APP_COPYRIGHT.warningTitle}
                    </h3>

                    <p className="text-muted-foreground mt-0.5 text-xs">
                      {APP_COPYRIGHT.warningSubtitle}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowWarningModal(false)}
                  aria-label="ปิดหน้าต่างแจ้งเตือน"
                  className="border-border bg-background text-muted-foreground flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-600"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* LAW REFERENCE CARD */}
              <div className="mt-5 space-y-3">
                <div className="rounded-2xl border border-rose-500/20 bg-gradient-to-br from-rose-500/[0.08] via-red-500/[0.04] to-transparent p-4">
                  <p className="text-[11px] font-bold text-rose-700 dark:text-rose-300">
                    ข้อกฎหมายที่เกี่ยวข้อง:
                  </p>
                  <p className="text-foreground mt-1 text-xs font-semibold leading-relaxed">
                    {APP_COPYRIGHT.warningLawRef}
                  </p>
                  <p
                    id="cyber-law-warning-desc"
                    className="text-muted-foreground mt-2 border-t border-rose-500/15 pt-2 text-xs leading-relaxed"
                  >
                    {APP_COPYRIGHT.warningMessage}
                  </p>
                </div>

                {/* AUTO-RESTORE STATUS BAR */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-300">
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    สถานะ: กู้คืน {APP_COPYRIGHT.signature} สำเร็จแล้ว
                  </span>

                  {tamperCount > 0 && (
                    <span className="rounded-md bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold tabular-nums text-rose-700 dark:text-rose-300">
                      ตรวจพบ {tamperCount} ครั้ง
                    </span>
                  )}
                </div>
              </div>

              {/* MODAL FOOTER */}
              <div className="mt-6 flex items-center justify-between gap-3">
                <span className="text-muted-foreground inline-flex items-center gap-1 text-[11px]">
                  <Sparkles
                    className="h-3.5 w-3.5 text-emerald-500"
                    aria-hidden="true"
                  />
                  {APP_COPYRIGHT.signature}
                </span>

                <button
                  type="button"
                  onClick={() => setShowWarningModal(false)}
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-gradient-to-r from-rose-600 via-red-600 to-orange-600 px-5 text-xs font-bold text-white shadow-md shadow-rose-600/25 transition-all hover:from-rose-700 hover:via-red-700 hover:to-orange-700 focus:outline-none focus:ring-2 focus:ring-rose-500/40"
                >
                  รับทราบและปิดหน้าต่าง
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

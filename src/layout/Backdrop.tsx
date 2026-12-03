'use client';

import type { FC } from 'react';
import { useSidebar } from '@/context/SidebarContext';

const Backdrop: FC = () => {
  const { isMobileOpen, toggleMobileSidebar } = useSidebar();

  if (!isMobileOpen) return null;

  return (
    <div
      aria-hidden="true"
      className="backdrop-blur-2xs fixed inset-0 z-40 bg-slate-950/55 transition-opacity lg:hidden"
      onClick={toggleMobileSidebar}
    />
  );
};

export default Backdrop;

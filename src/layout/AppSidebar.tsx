'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import axios from 'axios';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  BellDot,
  CalendarDays,
  CarFront,
  ChevronDown,
  FileCog,
  FilePenLine,
  LayoutDashboard,
  LoaderCircle,
  MoreHorizontal,
  UsersRound,
} from 'lucide-react';
import { toast } from 'react-toastify';

import { useSidebar } from '@/context/SidebarContext';
import api from '@/lib/axios';
import SidebarWidget from './SidebarWidget';

type StatusLevel = 'user' | 'member' | 'admin';
type MenuType = 'main' | 'others';

interface CurrentUser {
  id: number;
  prefix: string;
  firstName: string;
  lastName: string;
  statusLevel: StatusLevel;
}

type ProfileApiResponse = {
  success?: boolean;
  data?: CurrentUser;
  user?: CurrentUser;
} & Partial<CurrentUser>;

type SubNavItem = {
  name: string;
  path: string;
  pro?: boolean;
  new?: boolean;
};

type NavItem = {
  name: string;
  icon: ReactNode;
  path?: string;
  action?: 'testLine';
  subItems?: SubNavItem[];
  roles: StatusLevel[];
};

type OpenSubmenu = {
  type: MenuType;
  index: number;
} | null;

const navItems: NavItem[] = [
  {
    icon: <CalendarDays className="h-[19px] w-[19px]" aria-hidden="true" />,
    name: 'ปฏิทินใช้รถ',
    path: '/calendar',
    roles: ['admin', 'member', 'user'],
  },
  {
    icon: <CarFront className="h-[19px] w-[19px]" aria-hidden="true" />,
    name: 'จองรถ',
    path: '/bookingCar',
    roles: ['admin', 'member', 'user'],
  },
];

const othersItems: NavItem[] = [
  {
    icon: <LayoutDashboard className="h-[19px] w-[19px]" aria-hidden="true" />,
    name: 'Dashboard',
    path: '/dashboard',
    roles: ['admin', 'member'],
  },
  {
    icon: <FilePenLine className="h-[19px] w-[19px]" aria-hidden="true" />,
    name: 'จัดการจองรถ',
    subItems: [
      {
        name: 'รายการจอง',
        path: '/cars/carManage',
      },
    ],
    roles: ['admin', 'member'],
  },
  {
    icon: <FileCog className="h-[19px] w-[19px]" aria-hidden="true" />,
    name: 'การใช้ยานพาหนะ',
    subItems: [
      {
        name: 'การขับรถยนต์',
        path: '/carUsage/usage',
      },
      {
        name: 'เติมน้ำมัน',
        path: '/carUsage/car-oil',
      },
      {
        name: 'ซ่อมบำรุง',
        path: '/carUsage/car-repair',
      },
    ],
    roles: ['admin', 'member'],
  },
  {
    icon: <UsersRound className="h-[19px] w-[19px]" aria-hidden="true" />,
    name: 'จัดการสมาชิก',
    subItems: [
      {
        name: 'จัดการสมาชิกทั่วไป',
        path: '/users',
      },
      {
        name: 'จัดการคนขับรถ',
        path: '/users/user-car',
      },
    ],
    roles: ['admin'],
  },
  {
    icon: <CarFront className="h-[19px] w-[19px]" aria-hidden="true" />,
    name: 'ยานพาหนะทั้งหมด',
    subItems: [
      {
        name: 'จัดการรถ',
        path: '/cars',
      },
      {
        name: 'ประเภทรถ',
        path: '/cars/type',
      },
      {
        name: 'ยี่ห้อรถ',
        path: '/cars/car-brand',
      },
      {
        name: 'ยี่ห้อน้ำมัน',
        path: '/cars/brand-oil',
      },
    ],
    roles: ['admin', 'member'],
  },
  {
    icon: <BellDot className="h-[19px] w-[19px]" aria-hidden="true" />,
    name: 'ทดสอบ Line',
    action: 'testLine',
    roles: ['admin', 'member'],
  },
];

const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? '').replace(/\/$/, '');

function normalizePath(path: string): string {
  let normalized = path.replace(/\/+$/, '') || '/';

  if (
    basePath &&
    (normalized === basePath || normalized.startsWith(`${basePath}/`))
  ) {
    normalized = normalized.slice(basePath.length) || '/';
  }

  return normalized.replace(/\/+$/, '') || '/';
}

export default function AppSidebar() {
  const { isExpanded, isMobileOpen, isHovered, toggleMobileSidebar } =
    useSidebar();
  const pathname = usePathname();

  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [openSubmenu, setOpenSubmenu] = useState<OpenSubmenu>(null);
  const [testingLine, setTestingLine] = useState(false);

  const showLabels = isExpanded || isHovered || isMobileOpen;

  const isActive = useCallback(
    (path: string) => {
      const currentPath = normalizePath(pathname);
      const targetPath = normalizePath(path);

      if (currentPath === targetPath) {
        return true;
      }

      if (targetPath === '/cars') {
        return false;
      }

      if (targetPath === '/users') {
        return false;
      }

      return targetPath !== '/' && currentPath.startsWith(`${targetPath}/`);
    },
    [pathname],
  );

  useEffect(() => {
    let mounted = true;

    async function fetchCurrentUser() {
      try {
        const response = await api.get<ProfileApiResponse>('/api/auth/profile');
        const data = response.data;
        const user = data.data ?? data.user ?? data;

        if (!mounted) return;

        const statusLevel = user.statusLevel;

        if (
          statusLevel === 'user' ||
          statusLevel === 'member' ||
          statusLevel === 'admin'
        ) {
          setCurrentUser({
            id: Number(user.id),
            prefix: String(user.prefix ?? ''),
            firstName: String(user.firstName ?? ''),
            lastName: String(user.lastName ?? ''),
            statusLevel,
          });
        } else {
          setCurrentUser(null);
        }
      } catch (error) {
        console.error('โหลดข้อมูลผู้ใช้งานไม่สำเร็จ:', error);
        if (mounted) {
          setCurrentUser(null);
        }
      } finally {
        if (mounted) {
          setIsLoadingUser(false);
        }
      }
    }

    void fetchCurrentUser();

    return () => {
      mounted = false;
    };
  }, []);

  const visibleNavItems = useMemo(() => {
    if (!currentUser) return [];
    return navItems.filter((item) =>
      item.roles.includes(currentUser.statusLevel),
    );
  }, [currentUser]);

  const visibleOthersItems = useMemo(() => {
    if (!currentUser) return [];
    return othersItems.filter((item) =>
      item.roles.includes(currentUser.statusLevel),
    );
  }, [currentUser]);

  const canViewAdminMenu =
    currentUser?.statusLevel === 'admin' ||
    currentUser?.statusLevel === 'member';

  useEffect(() => {
    const groups: {
      type: MenuType;
      items: NavItem[];
    }[] = [
      { type: 'main', items: navItems },
      { type: 'others', items: othersItems },
    ];

    for (const group of groups) {
      const index = group.items.findIndex((item) =>
        item.subItems?.some((subItem) => isActive(subItem.path)),
      );

      if (index !== -1) {
        setOpenSubmenu({
          type: group.type,
          index,
        });
        return;
      }
    }

    setOpenSubmenu(null);
  }, [pathname, isActive]);

  const handleSubmenuToggle = (index: number, type: MenuType) => {
    setOpenSubmenu((previous) => {
      if (previous?.type === type && previous.index === index) {
        return null;
      }
      return { type, index };
    });
  };

  const handleLinkClick = () => {
    if (isMobileOpen) {
      toggleMobileSidebar();
    }
  };

  const handleTestLineNotify = async () => {
    if (testingLine) return;

    try {
      setTestingLine(true);
      const response = await api.post('/api/notify/test');

      toast.success(
        response.data?.message || 'ส่งข้อความทดสอบเข้ากลุ่ม LINE เรียบร้อยแล้ว',
      );
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message || 'ส่งข้อความทดสอบไม่สำเร็จ',
        );
      } else {
        toast.error('เกิดข้อผิดพลาดในการเชื่อมต่อ MOPH Notify');
      }
    } finally {
      setTestingLine(false);
    }
  };

  const renderMenuItems = (items: NavItem[], menuType: MenuType) => (
    <ul className="space-y-1">
      {items.map((nav, index) => {
        const isOpen =
          openSubmenu?.type === menuType && openSubmenu.index === index;

        const hasActiveChild =
          nav.subItems?.some((subItem) => isActive(subItem.path)) ?? false;

        const active = nav.path ? isActive(nav.path) : hasActiveChild;

        const itemClass = `
          group relative flex min-h-[42px] w-full
          items-center gap-3 rounded-xl
          px-3 py-2.5 text-left
          text-xs font-semibold
          transition-all duration-150
          ${
            active || isOpen
              ? 'bg-gradient-to-r from-blue-500/15 via-indigo-500/10 to-violet-500/10 text-blue-700 shadow-2xs dark:text-blue-200'
              : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
          }
          ${!showLabels ? 'justify-center px-2' : 'justify-start'}
        `;

        const iconClass = `
          flex h-5 w-5 shrink-0 items-center justify-center transition-colors
          ${
            active || isOpen
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-muted-foreground group-hover:text-foreground'
          }
        `;

        return (
          <li key={nav.name}>
            {nav.subItems ? (
              <button
                type="button"
                onClick={() => handleSubmenuToggle(index, menuType)}
                className={itemClass}
                title={!showLabels ? nav.name : undefined}
                aria-expanded={isOpen}
              >
                {active && showLabels && (
                  <span
                    aria-hidden="true"
                    className="h-5 w-1 shrink-0 rounded-full bg-gradient-to-b from-blue-600 via-indigo-600 to-violet-600"
                  />
                )}

                <span className={iconClass}>{nav.icon}</span>

                {showLabels && (
                  <>
                    <span className="min-w-0 flex-1 truncate">{nav.name}</span>

                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                        isOpen
                          ? 'rotate-180 text-blue-600 dark:text-blue-400'
                          : ''
                      }`}
                      aria-hidden="true"
                    />
                  </>
                )}
              </button>
            ) : nav.action === 'testLine' ? (
              <button
                type="button"
                onClick={() => void handleTestLineNotify()}
                disabled={testingLine}
                className={`${itemClass} disabled:pointer-events-none disabled:opacity-60`}
                title={!showLabels ? nav.name : undefined}
              >
                <span className={iconClass}>
                  {testingLine ? (
                    <LoaderCircle
                      className="h-[19px] w-[19px] animate-spin text-emerald-600"
                      aria-hidden="true"
                    />
                  ) : (
                    nav.icon
                  )}
                </span>

                {showLabels && (
                  <>
                    <span className="min-w-0 flex-1 truncate">
                      {testingLine ? 'กำลังส่งทดสอบ...' : nav.name}
                    </span>

                    <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                      TEST
                    </span>
                  </>
                )}
              </button>
            ) : (
              nav.path && (
                <Link
                  href={nav.path}
                  onClick={handleLinkClick}
                  className={itemClass}
                  title={!showLabels ? nav.name : undefined}
                  aria-current={active ? 'page' : undefined}
                >
                  {active && showLabels && (
                    <span
                      aria-hidden="true"
                      className="h-5 w-1 shrink-0 rounded-full bg-gradient-to-b from-blue-600 via-indigo-600 to-violet-600"
                    />
                  )}

                  <span className={iconClass}>{nav.icon}</span>

                  {showLabels && (
                    <span className="min-w-0 flex-1 truncate">{nav.name}</span>
                  )}
                </Link>
              )
            )}

            {/* SUBMENU */}
            {nav.subItems && showLabels && (
              <div
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
                  isOpen
                    ? 'grid-rows-[1fr] opacity-100'
                    : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="min-h-0 overflow-hidden">
                  <ul className="ml-5 mt-1 space-y-0.5 border-l-2 border-indigo-500/25 pl-3">
                    {nav.subItems.map((subItem) => {
                      const subActive = isActive(subItem.path);

                      return (
                        <li key={subItem.path}>
                          <Link
                            href={subItem.path}
                            onClick={handleLinkClick}
                            aria-current={subActive ? 'page' : undefined}
                            className={`flex min-h-9 items-center gap-2 rounded-lg px-3 py-2 text-xs transition-all duration-150 ${
                              subActive
                                ? 'bg-gradient-to-r from-blue-500/15 to-indigo-500/10 font-bold text-blue-700 dark:text-blue-200'
                                : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground font-medium'
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                                subActive
                                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600'
                                  : 'bg-muted-foreground/40'
                              }`}
                            />

                            <span className="min-w-0 flex-1 truncate">
                              {subItem.name}
                            </span>

                            {subItem.new && (
                              <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
                                NEW
                              </span>
                            )}

                            {subItem.pro && (
                              <span className="rounded bg-blue-500/15 px-1.5 py-0.5 text-[9px] font-bold text-blue-700 dark:text-blue-300">
                                PRO
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );

  return (
    <aside
      className={`border-border/80 bg-card text-foreground fixed inset-y-0 left-0 z-50 flex h-dvh flex-col border-r shadow-sm transition-[width,transform] duration-300 ease-in-out ${
        isMobileOpen
          ? 'w-[min(248px,calc(100vw-16px))] translate-x-0'
          : 'w-[min(248px,calc(100vw-16px))] -translate-x-full'
      } lg:translate-x-0 ${isExpanded || isHovered ? 'lg:w-60' : 'lg:w-19'}`}
    >
      {/* TOP ACCENT LINE */}
      <div
        aria-hidden="true"
        className="h-0.5 w-full shrink-0 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600"
      />

      {/* LOGO HEADER */}
      <div
        className={`border-border/80 h-17 flex shrink-0 items-center border-b bg-gradient-to-r from-blue-500/[0.05] via-indigo-500/[0.02] to-transparent ${
          showLabels ? 'justify-start px-4' : 'justify-center px-2'
        }`}
      >
        <Link
          href="/"
          onClick={handleLinkClick}
          className={`flex min-w-0 items-center ${
            showLabels ? 'justify-start' : 'justify-center'
          }`}
          aria-label="CAR-YTH หน้าหลัก"
        >
          {showLabels ? (
            <>
              <Image
                src={`${basePath}/images/logo/logo.svg`}
                alt="CAR-YTH"
                width={150}
                height={40}
                priority
                className="h-8 w-auto max-w-48 object-contain dark:hidden"
              />

              <Image
                src={`${basePath}/images/logo/logo-dark.svg`}
                alt="CAR-YTH"
                width={150}
                height={40}
                priority
                className="hidden h-8 w-auto max-w-48 object-contain dark:block"
              />
            </>
          ) : (
            <Image
              src={`${basePath}/images/logo/logo-icon1.svg`}
              alt="CAR-YTH"
              width={34}
              height={34}
              priority
              className="h-8 w-8 object-contain"
            />
          )}
        </Link>
      </div>

      {/* NAVIGATION */}
      <div
        className={`sidebar-scroll min-h-0 flex-1 overflow-y-auto overflow-x-hidden py-4 ${
          showLabels ? 'px-3' : 'px-2'
        }`}
      >
        <nav className="space-y-6 pb-4">
          <div>
            <MenuHeading label="MENU" showLabels={showLabels} />
            {!isLoadingUser && renderMenuItems(visibleNavItems, 'main')}
          </div>

          {!isLoadingUser && canViewAdminMenu && (
            <div>
              <MenuHeading label="ADMIN" showLabels={showLabels} />
              {renderMenuItems(visibleOthersItems, 'others')}
            </div>
          )}
        </nav>
      </div>

      {/* USER PROFILE WIDGET */}
      {showLabels && (
        <div className="border-border/80 bg-card shrink-0 border-t p-3">
          <SidebarWidget />
        </div>
      )}
    </aside>
  );
}

function MenuHeading({
  label,
  showLabels,
}: {
  label: string;
  showLabels: boolean;
}) {
  return (
    <div
      className={`mb-2.5 flex h-5 items-center ${
        showLabels ? 'justify-start px-3' : 'justify-center'
      }`}
    >
      {showLabels ? (
        <span className="bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-700 bg-clip-text text-[10px] font-extrabold tracking-[0.14em] text-transparent dark:from-blue-300 dark:via-indigo-300 dark:to-violet-300">
          {label}
        </span>
      ) : (
        <MoreHorizontal
          className="text-muted-foreground/60 h-5 w-5"
          aria-hidden="true"
        />
      )}
    </div>
  );
}

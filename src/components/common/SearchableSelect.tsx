'use client';

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Search, SearchX, X } from 'lucide-react';

export type SearchableSelectOption = {
  value: string;
  label: string;
  sublabel?: string;
  badge?: string;
  keywords?: string[];
};

export type SearchableSelectTheme = 'emerald' | 'amber' | 'blue';

export interface SearchableSelectProps {
  value: string;
  options: SearchableSelectOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  clearable?: boolean;
  theme?: SearchableSelectTheme;
  icon?: ReactNode;
  onChange: (value: string) => void;
}

type ThemeStyleConfig = {
  triggerOpen: string;
  triggerHover: string;
  badge: string;
  searchIcon: string;
  searchFocus: string;
  optionSelected: string;
  optionActive: string;
  checkIcon: string;
};

const themeStyles: Record<SearchableSelectTheme, ThemeStyleConfig> = {
  emerald: {
    triggerOpen: 'border-emerald-500 ring-4 ring-emerald-500/10',
    triggerHover:
      'hover:border-emerald-500/40 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10',
    badge:
      'border-emerald-500/25 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200',
    searchIcon: 'text-emerald-600 dark:text-emerald-400',
    searchFocus:
      'focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10',
    optionSelected:
      'bg-gradient-to-r from-emerald-500/15 to-teal-500/10 font-bold text-emerald-800 dark:text-emerald-200',
    optionActive: 'bg-emerald-500/10 text-foreground',
    checkIcon: 'text-emerald-600 dark:text-emerald-400',
  },
  amber: {
    triggerOpen: 'border-amber-500 ring-4 ring-amber-500/10',
    triggerHover:
      'hover:border-amber-500/40 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10',
    badge:
      'border-amber-500/25 bg-amber-500/15 text-amber-800 dark:text-amber-200',
    searchIcon: 'text-amber-600 dark:text-amber-400',
    searchFocus: 'focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10',
    optionSelected:
      'bg-gradient-to-r from-amber-500/15 to-orange-500/10 font-bold text-amber-800 dark:text-amber-200',
    optionActive: 'bg-amber-500/10 text-foreground',
    checkIcon: 'text-amber-600 dark:text-amber-400',
  },
  blue: {
    triggerOpen: 'border-blue-600 ring-4 ring-blue-500/10',
    triggerHover:
      'hover:border-blue-500/40 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10',
    badge: 'border-blue-500/25 bg-blue-500/15 text-blue-800 dark:text-blue-200',
    searchIcon: 'text-blue-600 dark:text-blue-400',
    searchFocus: 'focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10',
    optionSelected:
      'bg-gradient-to-r from-blue-500/15 to-indigo-500/10 font-bold text-blue-800 dark:text-blue-200',
    optionActive: 'bg-blue-500/10 text-foreground',
    checkIcon: 'text-blue-600 dark:text-blue-400',
  },
};

export default function SearchableSelect({
  value,
  options,
  placeholder = 'เลือกรายการ',
  searchPlaceholder = 'พิมพ์เพื่อค้นหา...',
  emptyText = 'ไม่พบข้อมูลที่ค้นหา',
  disabled = false,
  clearable = true,
  theme = 'amber',
  icon,
  onChange,
}: SearchableSelectProps) {
  const styles = themeStyles[theme];
  const listboxId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [floatingStyle, setFloatingStyle] = useState<CSSProperties>({});

  const selectedOption = useMemo(
    () => options.find((item) => item.value === value) ?? null,
    [options, value],
  );

  const filteredOptions = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return options;

    return options.filter((item) => {
      const searchable = [
        item.label,
        item.sublabel,
        item.badge,
        item.value,
        ...(item.keywords ?? []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return searchable.includes(keyword);
    });
  }, [options, query]);

  const activeHighlightedIndex = Math.min(
    highlightedIndex,
    Math.max(0, filteredOptions.length - 1),
  );

  const closeDropdown = useCallback(() => {
    setIsOpen(false);
    setQuery('');
    setHighlightedIndex(0);
  }, []);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;
    const estimatedHeight = 290;

    const openUpward = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;

    if (openUpward) {
      setFloatingStyle({
        position: 'fixed',
        left: rect.left,
        bottom: viewportHeight - rect.top + 6,
        width: rect.width,
        zIndex: 999999,
      });
    } else {
      setFloatingStyle({
        position: 'fixed',
        left: rect.left,
        top: rect.bottom + 6,
        width: rect.width,
        zIndex: 999999,
      });
    }
  }, []);

  const openDropdown = () => {
    if (disabled) return;
    setQuery('');
    setHighlightedIndex(0);
    updatePosition();
    setIsOpen(true);
  };

  useEffect(() => {
    if (!isOpen) return;

    const focusTimer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 10);

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        dropdownRef.current?.contains(target)
      ) {
        return;
      }
      closeDropdown();
    };

    const handleReposition = (event: Event) => {
      if (
        event.target instanceof Node &&
        dropdownRef.current?.contains(event.target)
      ) {
        return;
      }
      updatePosition();
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [isOpen, closeDropdown, updatePosition]);

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    closeDropdown();
  };

  return (
    <div className="relative w-full">
      {/* TRIGGER BUTTON */}
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        onClick={() => {
          if (isOpen) {
            closeDropdown();
          } else {
            openDropdown();
          }
        }}
        className={`border-border bg-background text-foreground shadow-2xs flex h-11 w-full items-center justify-between gap-2 rounded-xl border px-3 text-left text-sm font-medium outline-none transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${
          isOpen ? styles.triggerOpen : styles.triggerHover
        }`}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          {icon && (
            <span className="text-muted-foreground shrink-0">{icon}</span>
          )}

          {selectedOption ? (
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <span className="text-foreground truncate font-semibold">
                {selectedOption.label}
              </span>
              {selectedOption.badge && (
                <span
                  className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums ring-1 ring-inset ${styles.badge}`}
                >
                  {selectedOption.badge}
                </span>
              )}
            </div>
          ) : (
            <span className="text-muted-foreground truncate">
              {placeholder}
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {clearable && selectedOption && !disabled && (
            <span
              role="button"
              tabIndex={-1}
              aria-label="ล้างค่าที่เลือก"
              title="ล้างค่าที่เลือก"
              onClick={(event) => {
                event.stopPropagation();
                onChange('');
              }}
              className="text-muted-foreground flex h-6 w-6 items-center justify-center rounded-lg transition hover:bg-rose-500/10 hover:text-rose-600"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          )}

          <ChevronDown
            className={`text-muted-foreground h-4 w-4 transition-transform duration-200 ${
              isOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </div>
      </button>

      {/* PORTAL DROPDOWN PANEL */}
      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={dropdownRef}
            style={floatingStyle}
            className="border-border bg-card overflow-hidden rounded-2xl border shadow-2xl ring-1 ring-black/5 dark:ring-white/10"
          >
            {/* SEARCH INPUT */}
            <div className="border-border/70 bg-muted/40 border-b p-2.5">
              <div className="relative">
                <Search
                  className={`pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${styles.searchIcon}`}
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setHighlightedIndex(0);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'ArrowDown') {
                      event.preventDefault();
                      setHighlightedIndex((prev) =>
                        Math.min(
                          prev + 1,
                          Math.max(0, filteredOptions.length - 1),
                        ),
                      );
                    } else if (event.key === 'ArrowUp') {
                      event.preventDefault();
                      setHighlightedIndex((prev) => Math.max(prev - 1, 0));
                    } else if (
                      event.key === 'Enter' &&
                      filteredOptions[activeHighlightedIndex]
                    ) {
                      event.preventDefault();
                      handleSelect(
                        filteredOptions[activeHighlightedIndex].value,
                      );
                    } else if (event.key === 'Escape') {
                      event.preventDefault();
                      closeDropdown();
                    }
                  }}
                  placeholder={searchPlaceholder}
                  className={`border-border bg-background text-foreground placeholder:text-muted-foreground h-9 w-full rounded-xl border pl-9 pr-8 text-xs font-medium outline-none transition ${styles.searchFocus}`}
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setHighlightedIndex(0);
                    }}
                    aria-label="ล้างคำค้นหา"
                    className="text-muted-foreground hover:text-foreground absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {/* OPTIONS LIST */}
            <ul
              id={listboxId}
              role="listbox"
              className="max-h-56 overflow-y-auto overscroll-contain p-1.5"
            >
              {filteredOptions.length === 0 ? (
                <li className="flex flex-col items-center justify-center px-3 py-8 text-center">
                  <SearchX
                    className="text-muted-foreground mb-1.5 h-5 w-5"
                    aria-hidden="true"
                  />
                  <p className="text-muted-foreground text-xs font-medium">
                    {emptyText}
                  </p>
                </li>
              ) : (
                filteredOptions.map((option, index) => {
                  const isSelected = option.value === value;
                  const isHighlighted = index === activeHighlightedIndex;

                  return (
                    <li
                      key={option.value}
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setHighlightedIndex(index)}
                      onClick={() => handleSelect(option.value)}
                      className={`flex cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-xs transition-colors ${
                        isSelected
                          ? styles.optionSelected
                          : isHighlighted
                            ? styles.optionActive
                            : 'text-foreground hover:bg-muted/60'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="truncate font-bold">
                            {option.label}
                          </span>
                          {option.badge && (
                            <span
                              className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums ring-1 ring-inset ${styles.badge}`}
                            >
                              {option.badge}
                            </span>
                          )}
                        </div>
                        {option.sublabel && (
                          <p className="text-muted-foreground mt-0.5 truncate text-[11px]">
                            {option.sublabel}
                          </p>
                        )}
                      </div>

                      {isSelected && (
                        <Check
                          className={`h-4 w-4 shrink-0 ${styles.checkIcon}`}
                          aria-hidden="true"
                        />
                      )}
                    </li>
                  );
                })
              )}
            </ul>
          </div>,
          document.body,
        )}
    </div>
  );
}

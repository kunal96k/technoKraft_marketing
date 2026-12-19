import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, PlusCircle, Search, X } from 'lucide-react';
import {
  COURSES_CATALOG,
  filterCoursesCatalog,
} from '../../utils/coursesCatalog';

interface CourseTypeaheadProps {
  label?: string;
  required?: boolean;
  value: string;
  onChange: (courseName: string) => void;
  extraCourses?: readonly string[];
  placeholder?: string;
  error?: string;
  helperText?: string;
  testId?: string;
  id?: string;
}

export const CourseTypeahead: React.FC<CourseTypeaheadProps> = ({
  label = 'Course',
  required = false,
  value,
  onChange,
  extraCourses = [],
  placeholder = 'Search course or enter custom course',
  error,
  helperText,
  testId = 'course-typeahead',
  id,
}) => {
  const autoId = useId();
  const inputId = id ?? `course-typeahead-${autoId}`;
  const listboxId = `${inputId}-listbox`;
  const containerRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(value);
  const [customMode, setCustomMode] = useState(false);
  const [customInput, setCustomInput] = useState('');

  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setQuery(value);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open, value]);

  const isKnownCourse = useMemo(() => {
    const clean = value.trim().toLowerCase();
    if (!clean) return false;
    return (
      COURSES_CATALOG.some((c) => c.name.toLowerCase() === clean) ||
      extraCourses.some((c) => c.trim().toLowerCase() === clean)
    );
  }, [value, extraCourses]);

  const matches = useMemo(
    () => filterCoursesCatalog(open ? query : '', extraCourses).slice(0, 60),
    [open, query, extraCourses]
  );

  const trimmedQuery = query.trim();
  const exactMatchExists = useMemo(() => {
    if (!trimmedQuery) return true;
    const lower = trimmedQuery.toLowerCase();
    return (
      COURSES_CATALOG.some((c) => c.name.toLowerCase() === lower) ||
      extraCourses.some((c) => c.trim().toLowerCase() === lower)
    );
  }, [trimmedQuery, extraCourses]);

  const handleSelectCourse = (courseName: string) => {
    onChange(courseName);
    setQuery(courseName);
    setCustomMode(false);
    setOpen(false);
  };

  const handleEnableCustomMode = (seedValue: string) => {
    setCustomMode(true);
    setCustomInput(seedValue);
    if (seedValue.trim()) {
      onChange(seedValue.trim());
    }
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative" data-testid={testId}>
      {label && (
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            {label}
            {required && (
              <span className="ml-0.5 text-rose-500" aria-hidden="true">
                *
              </span>
            )}
          </label>
          {customMode ? (
            <button
              type="button"
              onClick={() => {
                setCustomMode(false);
                setOpen(true);
              }}
              className="text-[11px] font-medium text-blue-600 hover:underline dark:text-blue-400 cursor-pointer"
            >
              Choose from list
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleEnableCustomMode(value)}
              data-testid={`${testId}-other-btn`}
              className="text-[11px] font-medium text-blue-600 hover:underline dark:text-blue-400 cursor-pointer"
            >
              + Other custom course
            </button>
          )}
        </div>
      )}

      {customMode ? (
        <div className="space-y-1.5">
          <div className="relative">
            <input
              id={inputId}
              type="text"
              value={customInput}
              onChange={(e) => {
                setCustomInput(e.target.value);
                onChange(e.target.value);
              }}
              placeholder="Enter custom course name"
              data-testid={`${testId}-custom-input`}
              className={`block w-full min-h-[42px] rounded-lg border bg-white px-3.5 py-2 pr-9 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 focus-visible:border-blue-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 ${
                error
                  ? 'border-rose-500 dark:border-rose-500'
                  : 'border-blue-400 dark:border-blue-500/60'
              }`}
            />
            {customInput && (
              <button
                type="button"
                aria-label="Clear custom course"
                onClick={() => {
                  setCustomInput('');
                  onChange('');
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
          <p className="text-[11px] text-blue-600 dark:text-blue-400">
            Custom course name — saved cleanly with this student record.
          </p>
        </div>
      ) : (
        <>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id={inputId}
              type="text"
              role="combobox"
              aria-expanded={open}
              aria-controls={listboxId}
              aria-autocomplete="list"
              value={open ? query : value}
              onFocus={() => {
                setQuery('');
                setOpen(true);
              }}
              onChange={(e) => {
                const next = e.target.value;
                setQuery(next);
                setOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setOpen(false);
                  setQuery(value);
                } else if (e.key === 'Enter' && open) {
                  e.preventDefault();
                  if (matches.length > 0) {
                    handleSelectCourse(matches[0].name);
                  } else if (trimmedQuery) {
                    handleSelectCourse(trimmedQuery);
                  }
                }
              }}
              placeholder={value || placeholder}
              data-testid={`${testId}-input`}
              className={`block w-full min-h-[42px] rounded-lg border bg-white pl-9 pr-14 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 focus-visible:border-blue-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 ${
                error
                  ? 'border-rose-500 dark:border-rose-500'
                  : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
              }`}
            />
            <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-0.5">
              {(open ? query : value) && (
                <button
                  type="button"
                  aria-label="Clear course search"
                  onClick={() => {
                    setQuery('');
                    onChange('');
                    setOpen(true);
                  }}
                  className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                aria-label="Toggle course list"
                onClick={() => {
                  if (!open) setQuery('');
                  setOpen((prev) => !prev);
                }}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
              >
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          {open && (
            <div
              id={listboxId}
              role="listbox"
              className="absolute z-40 mt-1.5 max-h-64 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-900"
            >
              {trimmedQuery && !exactMatchExists && (
                <button
                  type="button"
                  role="option"
                  aria-selected={false}
                  onClick={() => handleEnableCustomMode(trimmedQuery)}
                  data-testid={`${testId}-use-custom`}
                  className="mb-1 flex w-full items-center justify-between gap-2 rounded-lg border border-blue-200 bg-blue-50/80 px-3 py-2 text-left text-xs font-semibold text-blue-700 hover:bg-blue-100 dark:border-blue-900/60 dark:bg-blue-950/50 dark:text-blue-300 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <PlusCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      Other: Use &ldquo;{trimmedQuery}&rdquo; as custom course
                    </span>
                  </span>
                </button>
              )}

              {matches.length === 0 ? (
                <div className="px-3 py-3 text-center text-xs text-slate-500 dark:text-slate-400">
                  No matching course in catalog. Click above to add as a custom course.
                </div>
              ) : (
                matches.map((item) => {
                  const selected =
                    value.trim().toLowerCase() === item.name.toLowerCase();
                  return (
                    <button
                      key={`${item.srNo}-${item.name}`}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => handleSelectCourse(item.name)}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                        selected
                          ? 'bg-blue-50 font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        {selected && (
                          <Check className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                        )}
                        <span className="truncate">{item.name}</span>
                      </span>
                    </button>
                  );
                })
              )}

              {!trimmedQuery && (
                <button
                  type="button"
                  onClick={() => handleEnableCustomMode('')}
                  className="mt-1 flex w-full items-center gap-1.5 border-t border-slate-100 px-3 py-2 text-left text-xs font-medium text-blue-600 hover:bg-slate-50 dark:border-slate-800 dark:text-blue-400 dark:hover:bg-slate-800/70 cursor-pointer"
                >
                  <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Other (Enter custom course name)</span>
                </button>
              )}
            </div>
          )}
        </>
      )}

      {!customMode && value && !isKnownCourse && !open && (
        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
          Custom course entry
        </p>
      )}
      {helperText && !error && (
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {helperText}
        </p>
      )}
      {error && (
        <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
};

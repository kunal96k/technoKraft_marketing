export const PAGE_SIZE_OPTIONS = [25, 50, 100, 200, 500] as const;

export type PageSizeOption = (typeof PAGE_SIZE_OPTIONS)[number];

export const DEFAULT_PAGE_SIZE: PageSizeOption = 25;

export type PaginationToken = number | 'ellipsis-left' | 'ellipsis-right';

export function getTotalPages(totalItems: number, pageSize: number): number {
  if (totalItems <= 0) return 0;
  const safeSize = Math.max(1, Math.floor(pageSize));
  return Math.ceil(totalItems / safeSize);
}

export function clampPage(page: number, totalPages: number): number {
  if (totalPages <= 0) return 1;
  return Math.min(Math.max(1, Math.floor(page)), totalPages);
}

export function getDisplayRange(
  currentPage: number,
  pageSize: number,
  totalItems: number
): { start: number; end: number; total: number } {
  if (totalItems <= 0) {
    return { start: 0, end: 0, total: 0 };
  }
  const safeSize = Math.max(1, Math.floor(pageSize));
  const totalPages = getTotalPages(totalItems, safeSize);
  const safePage = clampPage(currentPage, totalPages);
  const start = (safePage - 1) * safeSize + 1;
  const end = Math.min(safePage * safeSize, totalItems);
  return { start, end, total: totalItems };
}

export function paginateItems<T>(
  items: readonly T[],
  currentPage: number,
  pageSize: number
): T[] {
  if (items.length === 0) return [];
  const safeSize = Math.max(1, Math.floor(pageSize));
  const totalPages = getTotalPages(items.length, safeSize);
  const safePage = clampPage(currentPage, totalPages);
  const startIndex = (safePage - 1) * safeSize;
  return items.slice(startIndex, startIndex + safeSize);
}

export function getPaginationTokens(
  currentPage: number,
  totalPages: number,
  siblingCount = 1
): PaginationToken[] {
  if (totalPages <= 0) return [];

  const safePage = clampPage(currentPage, totalPages);
  const totalNumbers = siblingCount * 2 + 5;

  if (totalPages <= totalNumbers) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }

  const leftSiblingIndex = Math.max(safePage - siblingCount, 1);
  const rightSiblingIndex = Math.min(safePage + siblingCount, totalPages);

  const shouldShowLeftDots = leftSiblingIndex > 2;
  const shouldShowRightDots = rightSiblingIndex < totalPages - 1;

  if (!shouldShowLeftDots && shouldShowRightDots) {
    const leftItemCount = 3 + 2 * siblingCount;
    const leftRange = Array.from(
      { length: leftItemCount },
      (_, idx) => idx + 1
    );
    return [...leftRange, 'ellipsis-right', totalPages];
  }

  if (shouldShowLeftDots && !shouldShowRightDots) {
    const rightItemCount = 3 + 2 * siblingCount;
    const start = totalPages - rightItemCount + 1;
    const rightRange = Array.from(
      { length: rightItemCount },
      (_, idx) => start + idx
    );
    return [1, 'ellipsis-left', ...rightRange];
  }

  const middleRange = Array.from(
    { length: rightSiblingIndex - leftSiblingIndex + 1 },
    (_, idx) => leftSiblingIndex + idx
  );
  return [1, 'ellipsis-left', ...middleRange, 'ellipsis-right', totalPages];
}

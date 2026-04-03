"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";

interface PaginationProps {
  totalCount: number;
  totalPages: number;
  pageNumber: number;
  pageSize: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export default function Pagination({ totalCount, totalPages, pageNumber, pageSize, hasNextPage, hasPreviousPage }: PaginationProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const navigateTo = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(page));
    router.push(`${pathname}?${params.toString()}`);
  };

  const startItem = (pageNumber - 1) * pageSize + 1;
  const endItem = Math.min(pageNumber * pageSize, totalCount);

  return (
    <div className="flex items-center justify-between mt-4 px-1 text-sm text-gray-600">
      <span>Showing {startItem}–{endItem} of {totalCount} doctors</span>
      <div className="flex items-center gap-2">
        <button onClick={() => navigateTo(pageNumber - 1)} disabled={!hasPreviousPage}
          className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-40">
          ← Previous
        </button>
        <span className="text-xs text-gray-500">Page {pageNumber} of {totalPages}</span>
        <button onClick={() => navigateTo(pageNumber + 1)} disabled={!hasNextPage}
          className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-40">
          Next →
        </button>
      </div>
    </div>
  );
}


// import { Suspense } from "react";
// import Link from "next/link";
// import { doctorsApi } from "@/lib/api";
// import { DoctorStatus } from "@/types/doctor";
// import DoctorTable from "@/components/doctors/DoctorTable";
// import SearchFilterBar from "@/components/doctors/SearchFilterBar";
// import EmptyState from "@/components/common/EmptyState";
// import LoadingState from "@/components/common/LoadingState";
// import Pagination from "@/components/doctors/Pagination";

// interface DoctorsPageProps {
//   searchParams: { search?: string; status?: string; page?: string };
// }

// async function DoctorListContent({ searchParams }: DoctorsPageProps) {
//   const pageNumber = Math.max(1, parseInt(searchParams.page ?? "1", 10));
//   const status = searchParams.status as DoctorStatus | undefined;

//   let result;
//   let fetchError: string | null = null;

//   try {
//     result = await doctorsApi.getAll({
//       search: searchParams.search,
//       status: status || undefined,
//       pageNumber,
//       pageSize: 20,
//     });
//   } catch (err) {
//     fetchError = err instanceof Error ? err.message : "Failed to load doctors.";
//   }

//   if (fetchError) {
//     return (
//       <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
//         {fetchError} — Please ensure the backend API is running.
//       </div>
//     );
//   }

//   if (!result || result.items.length === 0) {
//     return (
//       <EmptyState
//         title={searchParams.search || searchParams.status ? "No doctors match your search" : "No doctors yet"}
//         description={searchParams.search || searchParams.status
//           ? "Try adjusting your search or filter."
//           : "Add your first doctor to get started."}
//         action={!searchParams.search && !searchParams.status
//           ? <Link href="/doctors/new" className="btn-primary">Add Doctor</Link>
//           : undefined}
//       />
//     );
//   }

//   return (
//     <>
//       <DoctorTable doctors={result.items} />
//       {result.totalPages > 1 && (
//         <Pagination
//           totalCount={result.totalCount}
//           totalPages={result.totalPages}
//           pageNumber={result.pageNumber}
//           pageSize={result.pageSize}
//           hasNextPage={result.hasNextPage}
//           hasPreviousPage={result.hasPreviousPage}
//         />
//       )}
//     </>
//   );
// }

// export default function DoctorsPage({ searchParams }: DoctorsPageProps) {
//   return (
//     <div className="space-y-6">
//       <div className="flex items-start justify-between gap-4">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">Doctors</h1>
//           <p className="text-sm text-gray-500 mt-1">Manage doctor licenses across your platform</p>
//         </div>
//         <Link href="/doctors/new" className="btn-primary flex-shrink-0">
//           <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
//           </svg>
//           Add Doctor
//         </Link>
//       </div>

//       <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
//         <Suspense fallback={<div className="h-10 bg-gray-100 rounded animate-pulse" />}>
//           <SearchFilterBar initialSearch={searchParams.search} initialStatus={searchParams.status} />
//         </Suspense>
//       </div>

//       <Suspense fallback={<LoadingState message="Loading doctors..." />}>
//         <DoctorListContent searchParams={searchParams} />
//       </Suspense>
//     </div>
//   );
// }
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { doctorsApi } from "@/lib/api";
import { Doctor, PagedResult } from "@/types/doctor";
import DoctorTable from "@/components/doctors/DoctorTable";
import SearchFilterBar from "@/components/doctors/SearchFilterBar";
import EmptyState from "@/components/common/EmptyState";
import LoadingState from "@/components/common/LoadingState";
import Pagination from "@/components/doctors/Pagination";

export default function DoctorsPage() {
  const searchParams = useSearchParams();
  const search = searchParams.get("search") ?? "";
  const status = searchParams.get("status") ?? "";
  const page = parseInt(searchParams.get("page") ?? "1", 10);

  const [result, setResult] = useState<PagedResult<Doctor> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    doctorsApi
      .getAll({
        search: search || undefined,
        status: (status as any) || undefined,
        pageNumber: page,
        pageSize: 20,
      })
      .then(setResult)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load doctors."))
      .finally(() => setLoading(false));
  }, [search, status, page]);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Doctors</h1>
          <p className="text-sm text-gray-500 mt-1">Manage doctor licenses across your platform</p>
        </div>
        <Link href="/doctors/new" className="btn-primary flex-shrink-0">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Doctor
        </Link>
      </div>

      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
        <SearchFilterBar initialSearch={search} initialStatus={status} />
      </div>

      {loading && <LoadingState message="Loading doctors..." />}

      {/* {error && (
        <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
          {error} — Please ensure the backend is running on <strong>{BASE_URL}</strong>
        </div>
      )} */}

      {!loading && !error && result?.items.length === 0 && (
        <EmptyState
          title={search || status ? "No doctors match your search" : "No doctors yet"}
          description={search || status ? "Try adjusting your search or filter." : "Add your first doctor to get started."}
          action={!search && !status ? <Link href="/doctors/new" className="btn-primary">Add Doctor</Link> : undefined}
        />
      )}

      {!loading && !error && result && result.items.length > 0 && (
        <>
          <DoctorTable doctors={result.items} />
          {result.totalPages > 1 && (
            <Pagination
              totalCount={result.totalCount}
              totalPages={result.totalPages}
              pageNumber={result.pageNumber}
              pageSize={result.pageSize}
              hasNextPage={result.hasNextPage}
              hasPreviousPage={result.hasPreviousPage}
            />
          )}
        </>
      )}
    </div>
  );
}
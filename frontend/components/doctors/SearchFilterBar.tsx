// "use client";

// import { DOCTOR_STATUSES } from "@/lib/constants";
// import { useRouter, usePathname, useSearchParams } from "next/navigation";
// import { useCallback, useState, useTransition } from "react";

// interface SearchFilterBarProps {
//   initialSearch?: string;
//   initialStatus?: string;
// }

// export default function SearchFilterBar({ initialSearch = "", initialStatus = "" }: SearchFilterBarProps) {
//   const router = useRouter();
//   const pathname = usePathname();
//   const searchParams = useSearchParams();
//   const [isPending, startTransition] = useTransition();
//   const [search, setSearch] = useState(initialSearch);
//   const [status, setStatus] = useState(initialStatus);

//   const applyFilters = useCallback(
//     (newSearch: string, newStatus: string) => {
//       const params = new URLSearchParams(searchParams.toString());
//       if (newSearch) params.set("search", newSearch); else params.delete("search");
//       if (newStatus) params.set("status", newStatus); else params.delete("status");
//       params.set("page", "1");
//       startTransition(() => { router.push(`${pathname}?${params.toString()}`); });
//     },
//     [pathname, router, searchParams]
//   );

//   return (
//     <div className="flex flex-col sm:flex-row gap-3">
//       <div className="relative flex-1">
//         <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
//           fill="none" viewBox="0 0 24 24" stroke="currentColor">
//           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
//             d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
//         </svg>
//         <input
//           type="text"
//           placeholder="Search by name or license number..."
//           value={search}
//           onChange={(e) => setSearch(e.target.value)}
//           onKeyDown={(e) => { if (e.key === "Enter") applyFilters(search, status); }}
//           className="form-input pl-9 pr-4"
//         />
//       </div>
//       <select
//         value={status}
//         onChange={(e) => { setStatus(e.target.value); applyFilters(search, e.target.value); }}
//         className="form-input w-full sm:w-44"
//       >
//         {DOCTOR_STATUSES.map((s) => (
//           <option key={s.value} value={s.value}>{s.label}</option>
//         ))}
//       </select>
//       <button onClick={() => applyFilters(search, status)} disabled={isPending} className="btn-primary">
//         {isPending ? "Searching..." : "Search"}
//       </button>
//       {(search || status) && (
//         <button onClick={() => { setSearch(""); setStatus(""); applyFilters("", ""); }} className="btn-secondary">
//           Clear
//         </button>
//       )}
//     </div>
//   );
// }
"use client";

import { DOCTOR_STATUSES } from "@/lib/constants";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useCallback, useState, useTransition } from "react";

interface SearchFilterBarProps {
  initialSearch?: string;
  initialStatus?: string;
}

export default function SearchFilterBar({ initialSearch = "", initialStatus = "" }: SearchFilterBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState(initialSearch);
  const [status, setStatus] = useState(initialStatus);

  const applyFilters = useCallback(
    (newSearch: string, newStatus: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (newSearch) params.set("search", newSearch); else params.delete("search");
      if (newStatus) params.set("status", newStatus); else params.delete("status");
      params.set("page", "1");
      startTransition(() => {
        router.push(`${pathname}?${params.toString()}`);
      });
    },
    [pathname, router, searchParams]
  );

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <div className="relative flex-1">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
          fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          placeholder="Search by name or license number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") applyFilters(search, status); }}
          className="form-input pl-9 pr-4"
        />
      </div>
      <select
        value={status}
        onChange={(e) => { setStatus(e.target.value); applyFilters(search, e.target.value); }}
        className="form-input w-full sm:w-44"
      >
        {DOCTOR_STATUSES.map((s) => (
          <option key={s.value} value={s.value}>{s.label}</option>
        ))}
      </select>
      <button
        onClick={() => applyFilters(search, status)}
        disabled={isPending}
        className="btn-primary"
      >
        {isPending ? "Searching..." : "Search"}
      </button>
      {(search || status) && (
        <button onClick={() => { setSearch(""); setStatus(""); applyFilters("", ""); }}
          className="btn-secondary">
          Clear
        </button>
      )}
    </div>
  );
}
// ```

// The `SearchFilterBar` **never calls the API directly** — it only updates the URL. The `useEffect` in `page.tsx` watches the URL params and calls the API when they change. So the flow is:
// ```
// Click Search → router.push() updates URL
// → useSearchParams() detects change in page.tsx
// → useEffect fires → doctorsApi.getAll() called from browser
// → hits http://localhost:64753 directly
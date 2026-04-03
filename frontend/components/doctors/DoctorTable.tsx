"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Doctor } from "@/types/doctor";
import StatusBadge from "@/components/common/StatusBadge";
import { formatDate, isExpired } from "@/lib/utils";
import { doctorsApi } from "@/lib/api";

interface DoctorTableProps {
  doctors: Doctor[];
}

export default function DoctorTable({ doctors }: DoctorTableProps) {
  const router = useRouter();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async (doctor: Doctor) => {
    if (!confirm(`Are you sure you want to remove Dr. ${doctor.fullName}?`)) return;
    setDeletingId(doctor.id);
    setError(null);
    try {
      await doctorsApi.delete(doctor.id);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete doctor.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>
      )}
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-100 text-sm">
          <thead>
            <tr className="bg-gray-50">
              {["Full Name", "Email", "Specialization", "License #", "Expiry Date", "Status", "Actions"].map((col) => (
                <th key={col} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {doctors.map((doctor) => {
              const expired = isExpired(doctor.licenseExpiryDate);
              const rowClass = doctor.status === "Expired" ? "bg-red-50/40 hover:bg-red-50" : "hover:bg-gray-50";
              return (
                <tr key={doctor.id} className={`transition-colors ${rowClass}`}>
                  <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">{doctor.fullName}</td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{doctor.email}</td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{doctor.specialization}</td>
                  <td className="px-4 py-3 font-mono text-gray-700 whitespace-nowrap">{doctor.licenseNumber}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={expired && doctor.status !== "Suspended" ? "text-red-600 font-medium" : "text-gray-600"}>
                      {formatDate(doctor.licenseExpiryDate)}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <StatusBadge status={doctor.status} />
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Link href={`/doctors/${doctor.id}/edit`}
                        className="text-blue-600 hover:text-blue-800 font-medium text-xs hover:underline">
                        Edit
                      </Link>
                      <span className="text-gray-300">|</span>
                      <button
                        onClick={() => handleDelete(doctor)}
                        disabled={deletingId === doctor.id}
                        className="text-red-500 hover:text-red-700 font-medium text-xs hover:underline disabled:opacity-50">
                        {deletingId === doctor.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

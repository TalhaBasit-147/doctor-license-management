// import Link from "next/link";
// import { notFound } from "next/navigation";
// import DoctorForm from "@/components/doctors/DoctorForm";
// import StatusBadge from "@/components/common/StatusBadge";
// import { doctorsApi } from "@/lib/api";

// interface EditDoctorPageProps {
//   params: { id: string };
// }

// export default async function EditDoctorPage({ params }: EditDoctorPageProps) {
//   let doctor;
//   try {
//     doctor = await doctorsApi.getById(params.id);
//   } catch {
//     notFound();
//   }

//   return (
//     <div className="max-w-2xl mx-auto space-y-6">
//       <nav className="flex items-center gap-2 text-sm text-gray-500">
//         <Link href="/doctors" className="hover:text-gray-700">Doctors</Link>
//         <span>/</span>
//         <span className="text-gray-900 font-medium truncate max-w-xs">{doctor.fullName}</span>
//       </nav>
//       <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
//         <div className="flex items-center justify-between mb-6">
//           <div>
//             <h1 className="text-xl font-bold text-gray-900">Edit Doctor</h1>
//             <p className="text-sm text-gray-500 mt-1">License #{doctor.licenseNumber}</p>
//           </div>
//           <StatusBadge status={doctor.status} />
//         </div>
//         <DoctorForm mode="edit" doctor={doctor} />
//       </div>
//     </div>
//   );
// }



"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import DoctorForm from "@/components/doctors/DoctorForm";
import StatusBadge from "@/components/common/StatusBadge";
import LoadingState from "@/components/common/LoadingState";
import { doctorsApi } from "@/lib/api";
import { Doctor } from "@/types/doctor";

export default function EditDoctorPage() {
  const params = useParams();
  const id = params.id as string;

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    doctorsApi
      .getById(id)
      .then(setDoctor)
      .catch((err) => setError(err instanceof Error ? err.message : "Doctor not found."))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingState message="Loading doctor..." />;

  if (error) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
          {error}
        </div>
        <Link href="/doctors" className="mt-4 inline-block text-sm text-blue-600 hover:underline">
          ← Back to Doctors
        </Link>
      </div>
    );
  }

  if (!doctor) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <nav className="flex items-center gap-2 text-sm text-gray-500">
        <Link href="/doctors" className="hover:text-gray-700">Doctors</Link>
        <span>/</span>
        <span className="text-gray-900 font-medium truncate max-w-xs">{doctor.fullName}</span>
      </nav>
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Edit Doctor</h1>
            <p className="text-sm text-gray-500 mt-1">License #{doctor.licenseNumber}</p>
          </div>
          <StatusBadge status={doctor.status} />
        </div>
        <DoctorForm mode="edit" doctor={doctor} />
      </div>
    </div>
  );
}
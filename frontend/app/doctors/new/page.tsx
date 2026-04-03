import Link from "next/link";
import DoctorForm from "@/components/doctors/DoctorForm";

export default function NewDoctorPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <nav className="flex items-center gap-2 text-sm text-gray-500">
        <Link href="/doctors" className="hover:text-gray-700">Doctors</Link>
        <span>/</span>
        <span className="text-gray-900 font-medium">Add Doctor</span>
      </nav>
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-gray-900">Add New Doctor</h1>
          <p className="text-sm text-gray-500 mt-1">
            All fields marked with <span className="text-red-500">*</span> are required.
          </p>
        </div>
        <DoctorForm mode="create" />
      </div>
    </div>
  );
}

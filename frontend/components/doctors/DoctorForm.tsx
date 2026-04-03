"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CreateDoctorPayload, Doctor } from "@/types/doctor";
import { doctorsApi } from "@/lib/api";
import { SPECIALIZATIONS } from "@/lib/constants";
import ErrorAlert from "@/components/common/ErrorAlert";

interface DoctorFormProps {
  mode: "create" | "edit";
  doctor?: Doctor;
}

interface FormState {
  fullName: string;
  email: string;
  specialization: string;
  licenseNumber: string;
  licenseExpiryDate: string;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  specialization?: string;
  licenseNumber?: string;
  licenseExpiryDate?: string;
}

const emptyForm: FormState = {
  fullName: "", email: "", specialization: "", licenseNumber: "", licenseExpiryDate: "",
};

function doctorToForm(doctor: Doctor): FormState {
  return {
    fullName: doctor.fullName,
    email: doctor.email,
    specialization: doctor.specialization,
    licenseNumber: doctor.licenseNumber,
    licenseExpiryDate: doctor.licenseExpiryDate.split("T")[0],
  };
}

function validateForm(form: FormState): FormErrors {
  const errors: FormErrors = {};
  if (!form.fullName.trim()) errors.fullName = "Full name is required.";
  if (!form.email.trim()) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = "Enter a valid email address.";
  }
  if (!form.specialization.trim()) errors.specialization = "Specialization is required.";
  if (!form.licenseNumber.trim()) {
    errors.licenseNumber = "License number is required.";
  } else if (!/^[A-Za-z0-9-]+$/.test(form.licenseNumber)) {
    errors.licenseNumber = "Only letters, numbers, and hyphens allowed.";
  }
  if (!form.licenseExpiryDate) errors.licenseExpiryDate = "License expiry date is required.";
  return errors;
}

export default function DoctorForm({ mode, doctor }: DoctorFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(
    mode === "edit" && doctor ? doctorToForm(doctor) : emptyForm
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setSubmitting(true);
    setApiError(null);
    const payload: CreateDoctorPayload = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      specialization: form.specialization.trim(),
      licenseNumber: form.licenseNumber.trim().toUpperCase(),
      licenseExpiryDate: form.licenseExpiryDate,
    };
    try {
      if (mode === "create") {
        await doctorsApi.create(payload);
      } else {
        await doctorsApi.update(doctor!.id, payload);
      }
      router.push("/doctors");
      router.refresh();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {apiError && <ErrorAlert message={apiError} onDismiss={() => setApiError(null)} />}

      <div>
        <label htmlFor="fullName" className="form-label">Full Name <span className="text-red-500">*</span></label>
        <input id="fullName" name="fullName" type="text" value={form.fullName} onChange={handleChange}
          placeholder="Dr. Jane Smith"
          className={`form-input ${errors.fullName ? "border-red-400 focus:ring-red-400" : ""}`} />
        {errors.fullName && <p className="form-error">{errors.fullName}</p>}
      </div>

      <div>
        <label htmlFor="email" className="form-label">Email <span className="text-red-500">*</span></label>
        <input id="email" name="email" type="email" value={form.email} onChange={handleChange}
          placeholder="jane.smith@hospital.com"
          className={`form-input ${errors.email ? "border-red-400 focus:ring-red-400" : ""}`} />
        {errors.email && <p className="form-error">{errors.email}</p>}
      </div>

      <div>
        <label htmlFor="specialization" className="form-label">Specialization <span className="text-red-500">*</span></label>
        <select id="specialization" name="specialization" value={form.specialization} onChange={handleChange}
          className={`form-input ${errors.specialization ? "border-red-400 focus:ring-red-400" : ""}`}>
          <option value="">Select a specialization</option>
          {SPECIALIZATIONS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        {errors.specialization && <p className="form-error">{errors.specialization}</p>}
      </div>

      <div>
        <label htmlFor="licenseNumber" className="form-label">License Number <span className="text-red-500">*</span></label>
        <input id="licenseNumber" name="licenseNumber" type="text" value={form.licenseNumber} onChange={handleChange}
          placeholder="LIC-12345"
          className={`form-input font-mono uppercase ${errors.licenseNumber ? "border-red-400 focus:ring-red-400" : ""}`} />
        {errors.licenseNumber && <p className="form-error">{errors.licenseNumber}</p>}
      </div>

      <div>
        <label htmlFor="licenseExpiryDate" className="form-label">License Expiry Date <span className="text-red-500">*</span></label>
        <input id="licenseExpiryDate" name="licenseExpiryDate" type="date" value={form.licenseExpiryDate} onChange={handleChange}
          className={`form-input ${errors.licenseExpiryDate ? "border-red-400 focus:ring-red-400" : ""}`} />
        {errors.licenseExpiryDate && <p className="form-error">{errors.licenseExpiryDate}</p>}
        <p className="text-xs text-gray-400 mt-1">
          If the expiry date is in the past, the doctor will be automatically marked as Expired.
        </p>
      </div>

      <div className="flex items-center gap-3 pt-2 border-t border-gray-100">
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? (mode === "create" ? "Creating..." : "Saving...") : (mode === "create" ? "Create Doctor" : "Save Changes")}
        </button>
        <button type="button" onClick={() => router.back()} className="btn-secondary">Cancel</button>
      </div>
    </form>
  );
}

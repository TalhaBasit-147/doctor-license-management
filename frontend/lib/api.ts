import { CreateDoctorPayload, Doctor, DoctorStatus, GetDoctorsParams, PagedResult, UpdateDoctorPayload } from "@/types/doctor";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:64753";

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    cache: "no-store",
  });

  if (!res.ok) {
    let errorMessage = `Request failed with status ${res.status}`;
    try {
      const errorData = await res.json();
      errorMessage = errorData.message || errorData.errors?.join(", ") || errorMessage;
    } catch {}
    throw new Error(errorMessage);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export const doctorsApi = {
  getAll: async (params: GetDoctorsParams = {}): Promise<PagedResult<Doctor>> => {
    const { search, status, pageNumber = 1, pageSize = 20 } = params;
    const query = new URLSearchParams();
    if (search) query.set("search", search);
    if (status) query.set("status", status);
    query.set("pageNumber", String(pageNumber));
    query.set("pageSize", String(pageSize));
    return apiFetch<PagedResult<Doctor>>(`/api/doctors?${query.toString()}`);
  },

  getById: async (id: string): Promise<Doctor> => {
    return apiFetch<Doctor>(`/api/doctors/${id}`);
  },

  create: async (payload: CreateDoctorPayload): Promise<Doctor> => {
    return apiFetch<Doctor>("/api/doctors", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  update: async (id: string, payload: UpdateDoctorPayload): Promise<Doctor> => {
    return apiFetch<Doctor>(`/api/doctors/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  updateStatus: async (id: string, status: DoctorStatus): Promise<Doctor> => {
    return apiFetch<Doctor>(`/api/doctors/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },

  delete: async (id: string): Promise<void> => {
    return apiFetch<void>(`/api/doctors/${id}`, {
      method: "DELETE",
    });
  },
};
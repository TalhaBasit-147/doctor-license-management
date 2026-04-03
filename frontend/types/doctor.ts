export type DoctorStatus = "Active" | "Expired" | "Suspended";

export interface Doctor {
  id: string;
  fullName: string;
  email: string;
  specialization: string;
  licenseNumber: string;
  licenseExpiryDate: string;
  status: DoctorStatus;
  statusLabel: string;
  createdDate: string;
  updatedDate: string | null;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface CreateDoctorPayload {
  fullName: string;
  email: string;
  specialization: string;
  licenseNumber: string;
  licenseExpiryDate: string;
}

export type UpdateDoctorPayload = CreateDoctorPayload;

export interface GetDoctorsParams {
  search?: string;
  status?: DoctorStatus | "";
  pageNumber?: number;
  pageSize?: number;
}

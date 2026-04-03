import { DoctorStatus } from "@/types/doctor";

export function formatDate(dateString: string): string {
  if (!dateString) return "—";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}

export function isExpired(expiryDateString: string): boolean {
  const expiry = new Date(expiryDateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return expiry < today;
}

export function getStatusColor(status: DoctorStatus): {
  bg: string;
  text: string;
  dot: string;
} {
  switch (status) {
    case "Active":
      return { bg: "bg-green-50", text: "text-green-700", dot: "bg-green-500" };
    case "Expired":
      return { bg: "bg-red-50", text: "text-red-700", dot: "bg-red-500" };
    case "Suspended":
      return { bg: "bg-yellow-50", text: "text-yellow-700", dot: "bg-yellow-500" };
    default:
      return { bg: "bg-gray-100", text: "text-gray-600", dot: "bg-gray-400" };
  }
}

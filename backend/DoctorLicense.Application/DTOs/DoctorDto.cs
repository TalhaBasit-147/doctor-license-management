using DoctorLicense.Domain.Enums;

namespace DoctorLicense.Application.DTOs;

public record DoctorDto(
    Guid Id,
    string FullName,
    string Email,
    string Specialization,
    string LicenseNumber,
    DateOnly LicenseExpiryDate,
    DoctorStatus Status,
    string StatusLabel,
    DateTime CreatedDate,
    DateTime? UpdatedDate
);

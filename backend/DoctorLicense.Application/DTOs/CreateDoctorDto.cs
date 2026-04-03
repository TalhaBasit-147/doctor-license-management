namespace DoctorLicense.Application.DTOs;

public record CreateDoctorDto(
    string FullName,
    string Email,
    string Specialization,
    string LicenseNumber,
    DateOnly LicenseExpiryDate
);

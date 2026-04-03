namespace DoctorLicense.Application.DTOs;

public record UpdateDoctorDto(
    string FullName,
    string Email,
    string Specialization,
    string LicenseNumber,
    DateOnly LicenseExpiryDate
);

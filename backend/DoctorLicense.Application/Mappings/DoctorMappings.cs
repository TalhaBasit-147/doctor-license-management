using DoctorLicense.Application.DTOs;
using DoctorLicense.Domain.Entities;

namespace DoctorLicense.Application.Mappings;

public static class DoctorMappings
{
    public static DoctorDto ToDto(this Doctor doctor) =>
        new(
            doctor.Id,
            doctor.FullName,
            doctor.Email,
            doctor.Specialization,
            doctor.LicenseNumber,
            doctor.LicenseExpiryDate,
            doctor.Status,
            doctor.Status.ToString(),
            doctor.CreatedDate,
            doctor.UpdatedDate
        );
}

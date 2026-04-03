using DoctorLicense.Domain.Enums;

namespace DoctorLicense.Application.DTOs;

public record GetDoctorsQueryDto(
    string? SearchTerm = null,
    DoctorStatus? Status = null,
    int PageNumber = 1,
    int PageSize = 20
);

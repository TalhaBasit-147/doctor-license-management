using DoctorLicense.Application.DTOs;
using DoctorLicense.Domain.Common;

namespace DoctorLicense.Application.Services;

public interface IDoctorService
{
    Task<PagedResult<DoctorDto>> GetAllAsync(
        GetDoctorsQueryDto query,
        CancellationToken cancellationToken = default);

    Task<Result<DoctorDto>> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default);

    Task<Result<DoctorDto>> CreateAsync(
        CreateDoctorDto dto,
        CancellationToken cancellationToken = default);

    Task<Result<DoctorDto>> UpdateAsync(
        Guid id,
        UpdateDoctorDto dto,
        CancellationToken cancellationToken = default);

    Task<Result<DoctorDto>> UpdateStatusAsync(
        Guid id,
        UpdateDoctorStatusDto dto,
        CancellationToken cancellationToken = default);

    Task<Result> DeleteAsync(
        Guid id,
        CancellationToken cancellationToken = default);
}

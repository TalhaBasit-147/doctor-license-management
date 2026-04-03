using DoctorLicense.Domain.Common;
using DoctorLicense.Domain.Entities;
using DoctorLicense.Domain.Enums;

namespace DoctorLicense.Domain.Interfaces;

public interface IDoctorRepository
{
    Task<PagedResult<Doctor>> GetAllAsync(
        string? searchTerm,
        DoctorStatus? status,
        int pageNumber,
        int pageSize,
        CancellationToken cancellationToken = default);

    Task<Doctor?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);

    Task<bool> LicenseNumberExistsAsync(
        string licenseNumber,
        Guid? excludeId = null,
        CancellationToken cancellationToken = default);

    Task<bool> EmailExistsAsync(
        string email,
        Guid? excludeId = null,
        CancellationToken cancellationToken = default);

    Task AddAsync(Doctor doctor, CancellationToken cancellationToken = default);

    Task UpdateAsync(Doctor doctor, CancellationToken cancellationToken = default);

    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}

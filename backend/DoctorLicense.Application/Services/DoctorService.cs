using DoctorLicense.Application.DTOs;
using DoctorLicense.Application.Mappings;
using DoctorLicense.Domain.Common;
using DoctorLicense.Domain.Entities;
using DoctorLicense.Domain.Interfaces;

namespace DoctorLicense.Application.Services;

public class DoctorService : IDoctorService
{
    private readonly IDoctorRepository _repository;

    public DoctorService(IDoctorRepository repository)
    {
        _repository = repository;
    }

    public async Task<PagedResult<DoctorDto>> GetAllAsync(
        GetDoctorsQueryDto query,
        CancellationToken cancellationToken = default)
    {
        var pagedDoctors = await _repository.GetAllAsync(
            query.SearchTerm,
            query.Status,
            query.PageNumber,
            query.PageSize,
            cancellationToken);

        return new PagedResult<DoctorDto>
        {
            Items = pagedDoctors.Items.Select(d => d.ToDto()).ToList(),
            TotalCount = pagedDoctors.TotalCount,
            PageNumber = pagedDoctors.PageNumber,
            PageSize = pagedDoctors.PageSize
        };
    }

    public async Task<Result<DoctorDto>> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var doctor = await _repository.GetByIdAsync(id, cancellationToken);
        return doctor is null
            ? Result<DoctorDto>.Failure($"Doctor with id '{id}' was not found.")
            : Result<DoctorDto>.Success(doctor.ToDto());
    }

    public async Task<Result<DoctorDto>> CreateAsync(
        CreateDoctorDto dto,
        CancellationToken cancellationToken = default)
    {
        var licenseExists = await _repository.LicenseNumberExistsAsync(
            dto.LicenseNumber, null, cancellationToken);

        if (licenseExists)
            return Result<DoctorDto>.Failure(
                $"License number '{dto.LicenseNumber}' is already registered.");

        var emailExists = await _repository.EmailExistsAsync(
            dto.Email, null, cancellationToken);

        if (emailExists)
            return Result<DoctorDto>.Failure(
                $"Email '{dto.Email}' is already registered.");

        var doctor = Doctor.Create(
            dto.FullName,
            dto.Email,
            dto.Specialization,
            dto.LicenseNumber,
            dto.LicenseExpiryDate);

        await _repository.AddAsync(doctor, cancellationToken);
        await _repository.SaveChangesAsync(cancellationToken);

        return Result<DoctorDto>.Success(doctor.ToDto());
    }

    public async Task<Result<DoctorDto>> UpdateAsync(
        Guid id,
        UpdateDoctorDto dto,
        CancellationToken cancellationToken = default)
    {
        var doctor = await _repository.GetByIdAsync(id, cancellationToken);
        if (doctor is null)
            return Result<DoctorDto>.Failure($"Doctor with id '{id}' was not found.");

        var licenseExists = await _repository.LicenseNumberExistsAsync(
            dto.LicenseNumber, id, cancellationToken);

        if (licenseExists)
            return Result<DoctorDto>.Failure(
                $"License number '{dto.LicenseNumber}' is already in use by another doctor.");

        var emailExists = await _repository.EmailExistsAsync(
            dto.Email, id, cancellationToken);

        if (emailExists)
            return Result<DoctorDto>.Failure(
                $"Email '{dto.Email}' is already in use by another doctor.");

        doctor.Update(
            dto.FullName,
            dto.Email,
            dto.Specialization,
            dto.LicenseNumber,
            dto.LicenseExpiryDate);

        await _repository.UpdateAsync(doctor, cancellationToken);
        await _repository.SaveChangesAsync(cancellationToken);

        return Result<DoctorDto>.Success(doctor.ToDto());
    }

    public async Task<Result<DoctorDto>> UpdateStatusAsync(
        Guid id,
        UpdateDoctorStatusDto dto,
        CancellationToken cancellationToken = default)
    {
        var doctor = await _repository.GetByIdAsync(id, cancellationToken);
        if (doctor is null)
            return Result<DoctorDto>.Failure($"Doctor with id '{id}' was not found.");

        doctor.UpdateStatus(dto.Status);

        await _repository.UpdateAsync(doctor, cancellationToken);
        await _repository.SaveChangesAsync(cancellationToken);

        return Result<DoctorDto>.Success(doctor.ToDto());
    }

    public async Task<Result> DeleteAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var doctor = await _repository.GetByIdAsync(id, cancellationToken);
        if (doctor is null)
            return Result.Failure($"Doctor with id '{id}' was not found.");

        doctor.SoftDelete();

        await _repository.UpdateAsync(doctor, cancellationToken);
        await _repository.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}

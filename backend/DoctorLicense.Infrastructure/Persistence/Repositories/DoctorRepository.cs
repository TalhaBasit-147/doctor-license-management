using Dapper;
using DoctorLicense.Domain.Common;
using DoctorLicense.Domain.Entities;
using DoctorLicense.Domain.Enums;
using DoctorLicense.Domain.Interfaces;
using DoctorLicense.Infrastructure.Persistence;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace DoctorLicense.Infrastructure.Persistence.Repositories;

public class DoctorRepository : IDoctorRepository
{
    private readonly AppDbContext _context;
    private readonly string _connectionString;

    public DoctorRepository(AppDbContext context, IConfiguration configuration)
    {
        _context = context;
        _connectionString = configuration.GetConnectionString("DefaultConnection")
            ?? throw new InvalidOperationException("Connection string 'DefaultConnection' not found.");
    }

    public async Task<PagedResult<Doctor>> GetAllAsync(
        string? searchTerm,
        DoctorStatus? status,
        int pageNumber,
        int pageSize,
        CancellationToken cancellationToken = default)
    {
        await using var connection = new SqlConnection(_connectionString);

        var parameters = new DynamicParameters();
        parameters.Add("@SearchTerm", string.IsNullOrWhiteSpace(searchTerm) ? null : searchTerm.Trim());
        parameters.Add("@Status", status.HasValue ? (byte?)((byte)status.Value) : null);
        parameters.Add("@PageNumber", pageNumber);
        parameters.Add("@PageSize", pageSize);

        var rows = (await connection.QueryAsync<DoctorRow>(
            "sp_GetDoctors",
            parameters,
            commandType: System.Data.CommandType.StoredProcedure)).ToList();

        var totalCount = rows.FirstOrDefault()?.TotalCount ?? 0;
        var doctors = rows.Select(MapRowToDoctor).ToList();

        return new PagedResult<Doctor>
        {
            Items = doctors,
            TotalCount = totalCount,
            PageNumber = pageNumber,
            PageSize = pageSize
        };
    }

    public async Task<Doctor?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
        => await _context.Doctors.FirstOrDefaultAsync(d => d.Id == id, cancellationToken);

    public async Task<bool> LicenseNumberExistsAsync(
        string licenseNumber,
        Guid? excludeId = null,
        CancellationToken cancellationToken = default)
    {
        var normalized = licenseNumber.Trim().ToUpperInvariant();
        return await _context.Doctors
            .Where(d => d.LicenseNumber == normalized && (excludeId == null || d.Id != excludeId))
            .AnyAsync(cancellationToken);
    }

    public async Task<bool> EmailExistsAsync(
        string email,
        Guid? excludeId = null,
        CancellationToken cancellationToken = default)
    {
        var normalized = email.Trim().ToLowerInvariant();
        return await _context.Doctors
            .Where(d => d.Email == normalized && (excludeId == null || d.Id != excludeId))
            .AnyAsync(cancellationToken);
    }

    public async Task AddAsync(Doctor doctor, CancellationToken cancellationToken = default)
        => await _context.Doctors.AddAsync(doctor, cancellationToken);

    public Task UpdateAsync(Doctor doctor, CancellationToken cancellationToken = default)
    {
        _context.Doctors.Update(doctor);
        return Task.CompletedTask;
    }

    public async Task SaveChangesAsync(CancellationToken cancellationToken = default)
        => await _context.SaveChangesAsync(cancellationToken);

    private static Doctor MapRowToDoctor(DoctorRow row)
    {
        var doctor = (Doctor)Activator.CreateInstance(typeof(Doctor), nonPublic: true)!;
        var type = typeof(Doctor);

        type.GetProperty(nameof(Doctor.Id))!.SetValue(doctor, row.Id);
        type.GetProperty(nameof(Doctor.FullName))!.SetValue(doctor, row.FullName);
        type.GetProperty(nameof(Doctor.Email))!.SetValue(doctor, row.Email);
        type.GetProperty(nameof(Doctor.Specialization))!.SetValue(doctor, row.Specialization);
        type.GetProperty(nameof(Doctor.LicenseNumber))!.SetValue(doctor, row.LicenseNumber);
        type.GetProperty(nameof(Doctor.LicenseExpiryDate))!.SetValue(doctor, DateOnly.FromDateTime(row.LicenseExpiryDate));
        type.GetProperty(nameof(Doctor.Status))!.SetValue(doctor, (DoctorStatus)row.Status);
        type.GetProperty(nameof(Doctor.CreatedDate))!.SetValue(doctor, row.CreatedDate);
        type.GetProperty(nameof(Doctor.UpdatedDate))!.SetValue(doctor, row.UpdatedDate);
        type.GetProperty(nameof(Doctor.IsDeleted))!.SetValue(doctor, false);

        return doctor;
    }

    private sealed class DoctorRow
    {
        public Guid Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Specialization { get; set; } = string.Empty;
        public string LicenseNumber { get; set; } = string.Empty;
        public DateTime LicenseExpiryDate { get; set; }
        public byte Status { get; set; }
        public DateTime CreatedDate { get; set; }
        public DateTime? UpdatedDate { get; set; }
        public int TotalCount { get; set; }
    }
}

using DoctorLicense.Domain.Enums;

namespace DoctorLicense.Domain.Entities;

public class Doctor
{
    public Guid Id { get; private set; }
    public string FullName { get; private set; } = string.Empty;
    public string Email { get; private set; } = string.Empty;
    public string Specialization { get; private set; } = string.Empty;
    public string LicenseNumber { get; private set; } = string.Empty;
    public DateOnly LicenseExpiryDate { get; private set; }
    public DoctorStatus Status { get; private set; }
    public DateTime CreatedDate { get; private set; }
    public DateTime? UpdatedDate { get; private set; }
    public bool IsDeleted { get; private set; }

    // EF Core constructor
    private Doctor() { }

    public static Doctor Create(
        string fullName,
        string email,
        string specialization,
        string licenseNumber,
        DateOnly licenseExpiryDate)
    {
        return new Doctor
        {
            Id = Guid.NewGuid(),
            FullName = fullName.Trim(),
            Email = email.Trim().ToLowerInvariant(),
            Specialization = specialization.Trim(),
            LicenseNumber = licenseNumber.Trim().ToUpperInvariant(),
            LicenseExpiryDate = licenseExpiryDate,
            Status = ComputeStatus(DoctorStatus.Active, licenseExpiryDate),
            CreatedDate = DateTime.UtcNow,
            IsDeleted = false
        };
    }

    public void Update(
        string fullName,
        string email,
        string specialization,
        string licenseNumber,
        DateOnly licenseExpiryDate)
    {
        FullName = fullName.Trim();
        Email = email.Trim().ToLowerInvariant();
        Specialization = specialization.Trim();
        LicenseNumber = licenseNumber.Trim().ToUpperInvariant();
        LicenseExpiryDate = licenseExpiryDate;
        Status = ComputeStatus(Status, licenseExpiryDate);
        UpdatedDate = DateTime.UtcNow;
    }

    public void UpdateStatus(DoctorStatus newStatus)
    {
        Status = ComputeStatus(newStatus, LicenseExpiryDate);
        UpdatedDate = DateTime.UtcNow;
    }

    public void SoftDelete()
    {
        IsDeleted = true;
        UpdatedDate = DateTime.UtcNow;
    }

    /// <summary>
    /// Business rule: Suspended always stays Suspended.
    /// If not Suspended and expiry is in the past => Expired.
    /// Otherwise use the intended status.
    /// </summary>
    public static DoctorStatus ComputeStatus(DoctorStatus intendedStatus, DateOnly expiryDate)
    {
        if (intendedStatus == DoctorStatus.Suspended)
            return DoctorStatus.Suspended;

        return expiryDate < DateOnly.FromDateTime(DateTime.UtcNow)
            ? DoctorStatus.Expired
            : intendedStatus;
    }
}

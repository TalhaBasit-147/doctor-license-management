-- =============================================
-- Doctor License Management - Database Setup
-- =============================================

IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'DoctorLicenseDB')
BEGIN
    CREATE DATABASE DoctorLicenseDB;
END
GO

USE DoctorLicenseDB;
GO

-- =============================================
-- Doctors Table
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Doctors')
BEGIN
    CREATE TABLE Doctors (
        Id                UNIQUEIDENTIFIER  NOT NULL DEFAULT NEWSEQUENTIALID(),
        FullName          NVARCHAR(150)     NOT NULL,
        Email             NVARCHAR(255)     NOT NULL,
        Specialization    NVARCHAR(100)     NOT NULL,
        LicenseNumber     NVARCHAR(50)      NOT NULL,
        LicenseExpiryDate DATE              NOT NULL,
        Status            TINYINT           NOT NULL DEFAULT 1,
        -- Status values: 1 = Active, 2 = Expired, 3 = Suspended
        CreatedDate       DATETIME2         NOT NULL DEFAULT GETUTCDATE(),
        IsDeleted         BIT               NOT NULL DEFAULT 0,
        UpdatedDate       DATETIME2         NULL,

        CONSTRAINT PK_Doctors PRIMARY KEY (Id),
        CONSTRAINT CHK_Doctors_Status CHECK (Status IN (1, 2, 3))
    );
END
GO

-- =============================================
-- Indexes
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'UQ_Doctors_LicenseNumber')
    CREATE UNIQUE NONCLUSTERED INDEX UQ_Doctors_LicenseNumber
        ON Doctors (LicenseNumber)
        WHERE IsDeleted = 0;
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'UQ_Doctors_Email')
    CREATE UNIQUE NONCLUSTERED INDEX UQ_Doctors_Email
        ON Doctors (Email)
        WHERE IsDeleted = 0;
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Doctors_Status')
    CREATE NONCLUSTERED INDEX IX_Doctors_Status
        ON Doctors (Status)
        WHERE IsDeleted = 0;
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Doctors_IsDeleted')
    CREATE NONCLUSTERED INDEX IX_Doctors_IsDeleted
        ON Doctors (IsDeleted);
GO

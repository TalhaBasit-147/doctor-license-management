USE DoctorLicenseDB;
GO

-- =============================================
-- SP: Get Doctor List with expiry logic,
--     search by name/license, filter by status
-- =============================================
CREATE OR ALTER PROCEDURE sp_GetDoctors
    @SearchTerm  NVARCHAR(200) = NULL,
    @Status      TINYINT       = NULL,   -- NULL = all; 1=Active,2=Expired,3=Suspended
    @PageNumber  INT           = 1,
    @PageSize    INT           = 20
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Today DATE = CAST(GETUTCDATE() AS DATE);

    ;WITH DoctorsCTE AS (
        SELECT
            d.Id,
            d.FullName,
            d.Email,
            d.Specialization,
            d.LicenseNumber,
            d.LicenseExpiryDate,
            d.CreatedDate,
            d.UpdatedDate,
            CASE
                WHEN d.Status = 3 THEN 3
                WHEN d.LicenseExpiryDate < @Today THEN 2
                ELSE 1
            END AS Status
        FROM Doctors d
        WHERE d.IsDeleted = 0
    )
    SELECT
        Id,
        FullName,
        Email,
        Specialization,
        LicenseNumber,
        LicenseExpiryDate,
        Status,
        CreatedDate,
        UpdatedDate,
        COUNT(*) OVER() AS TotalCount
    FROM DoctorsCTE
    WHERE
        (
            @SearchTerm IS NULL
            OR FullName       LIKE '%' + @SearchTerm + '%'
            OR LicenseNumber  LIKE '%' + @SearchTerm + '%'
        )
        AND (
            @Status IS NULL
            OR Status = @Status
        )
    ORDER BY CreatedDate DESC
    OFFSET (@PageNumber - 1) * @PageSize ROWS
    FETCH NEXT @PageSize ROWS ONLY;
END
GO

-- =============================================
-- SP (Bonus): Get Expired Doctors only
-- =============================================
CREATE OR ALTER PROCEDURE sp_GetExpiredDoctors
    @PageNumber INT = 1,
    @PageSize   INT = 20
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Today DATE = CAST(GETUTCDATE() AS DATE);

    SELECT
        d.Id,
        d.FullName,
        d.Email,
        d.Specialization,
        d.LicenseNumber,
        d.LicenseExpiryDate,
        2 AS Status,
        d.CreatedDate,
        d.UpdatedDate,
        COUNT(*) OVER() AS TotalCount
    FROM Doctors d
    WHERE
        d.IsDeleted = 0
        AND d.Status <> 3
        AND d.LicenseExpiryDate < @Today
    ORDER BY d.LicenseExpiryDate ASC
    OFFSET (@PageNumber - 1) * @PageSize ROWS
    FETCH NEXT @PageSize ROWS ONLY;
END
GO

using DoctorLicense.Application.DTOs;
using FluentValidation;

namespace DoctorLicense.Application.Validators;

public class UpdateStatusValidator : AbstractValidator<UpdateDoctorStatusDto>
{
    public UpdateStatusValidator()
    {
        RuleFor(x => x.Status)
            .IsInEnum().WithMessage("Status must be 1 (Active), 2 (Expired), or 3 (Suspended).");
    }
}

using DoctorLicense.Application.Services;
using DoctorLicense.Application.Validators;
using FluentValidation;
using Microsoft.Extensions.DependencyInjection;

namespace DoctorLicense.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<IDoctorService, DoctorService>();
        services.AddValidatorsFromAssemblyContaining<CreateDoctorValidator>();
        return services;
    }
}
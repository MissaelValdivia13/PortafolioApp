using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using Portfolio.Application.Services;
using Portfolio.Application.Validators;

namespace Portfolio.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<IProjectService, ProjectService>();
        services.AddValidatorsFromAssemblyContaining<CreateProjectRequestValidator>();
        return services;
    }
}
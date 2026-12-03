using FluentValidation;
using Portfolio.Application.DTOs.Projects;

namespace Portfolio.Application.Validators;

public sealed class CreateProjectRequestValidator : AbstractValidator<CreateProjectRequest>
{
    public CreateProjectRequestValidator()
    {
        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("El título es obligatorio.")
            .MaximumLength(150);

        RuleFor(x => x.Slug)
            .NotEmpty().WithMessage("El slug es obligatorio.")
            .MaximumLength(160)
            .Matches("^[a-z0-9-]+$")
            .WithMessage("El slug solo puede contener minúsculas, números y guiones.");

        RuleFor(x => x.Summary)
            .NotEmpty().WithMessage("El resumen es obligatorio.")
            .MaximumLength(600);

        RuleFor(x => x.ArchitectureNotes)
            .NotEmpty().WithMessage("Describe las decisiones de arquitectura del proyecto.");

        RuleFor(x => x.ChallengesSolved)
            .NotEmpty().WithMessage("Describe los retos técnicos resueltos.");

        RuleFor(x => x.TechStack)
            .NotNull()
            .Must(stack => stack.Count > 0)
            .WithMessage("Agrega al menos una tecnología al stack.");
    }
}
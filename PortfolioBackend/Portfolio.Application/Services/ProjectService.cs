using Portfolio.Application.DTOs.Projects;
using Portfolio.Domain.Entities;
using Portfolio.Domain.Interfaces;

namespace Portfolio.Application.Services;

public interface IProjectService
{
    Task<IReadOnlyList<ProjectDto>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<ProjectDto?> GetBySlugAsync(string slug, CancellationToken cancellationToken = default);
    Task<ProjectDto> CreateAsync(CreateProjectRequest request, CancellationToken cancellationToken = default);
}

public sealed class ProjectService(IProjectRepository repository) : IProjectService
{
    public async Task<IReadOnlyList<ProjectDto>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        var projects = await repository.GetAllAsync(cancellationToken);
        return projects.Select(MapToDto).ToList();
    }

    public async Task<ProjectDto?> GetBySlugAsync(string slug, CancellationToken cancellationToken = default)
    {
        var project = await repository.GetBySlugAsync(slug, cancellationToken);
        return project is null ? null : MapToDto(project);
    }

    public async Task<ProjectDto> CreateAsync(CreateProjectRequest request, CancellationToken cancellationToken = default)
    {
        var existing = await repository.GetBySlugAsync(request.Slug, cancellationToken);
        if (existing is not null)
        {
            throw new InvalidOperationException($"Ya existe un proyecto con el slug '{request.Slug}'.");
        }

        var entity = new Project(
            request.Title.Trim(),
            request.Slug.Trim().ToLowerInvariant(),
            request.Summary.Trim(),
            request.ArchitectureNotes.Trim(),
            request.ChallengesSolved.Trim(),
            request.TechStack.Where(t => !string.IsNullOrWhiteSpace(t)).Select(t => t.Trim()).ToList(),
            request.RepoUrl?.Trim(),
            request.LiveDemoUrl?.Trim(),
            request.IsFeatured
        );

        await repository.AddAsync(entity, cancellationToken);
        await repository.SaveChangesAsync(cancellationToken);

        return MapToDto(entity);
    }

    private static ProjectDto MapToDto(Project p) => new(
        p.Id,
        p.Title,
        p.Slug,
        p.Summary,
        p.ArchitectureNotes,
        p.ChallengesSolved,
        p.TechStack,
        p.RepoUrl,
        p.LiveDemoUrl,
        p.IsFeatured,
        p.CreatedAtUtc
    );
}
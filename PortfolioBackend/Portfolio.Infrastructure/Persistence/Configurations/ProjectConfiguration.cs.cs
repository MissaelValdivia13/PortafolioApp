using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Portfolio.Domain.Entities;

namespace Portfolio.Infrastructure.Persistence.Configurations;

public class ProjectConfiguration : IEntityTypeConfiguration<Project>
{
    public void Configure(EntityTypeBuilder<Project> builder)
    {
        builder.ToTable("projects");
        builder.HasKey(p => p.Id);

        builder.Property(p => p.Title).HasMaxLength(150).IsRequired();
        builder.Property(p => p.Slug).HasMaxLength(160).IsRequired();
        builder.HasIndex(p => p.Slug).IsUnique();

        builder.Property(p => p.Summary).HasMaxLength(600).IsRequired();
        builder.Property(p => p.ArchitectureNotes).HasColumnType("text").IsRequired();
        builder.Property(p => p.ChallengesSolved).HasColumnType("text").IsRequired();
        builder.Property(p => p.RepoUrl).HasMaxLength(300);
        builder.Property(p => p.LiveDemoUrl).HasMaxLength(300);

        var comparer = new ValueComparer<List<string>>(
            (c1, c2) => (c1 ?? new List<string>()).SequenceEqual(c2 ?? new List<string>()),
            c => (c ?? new List<string>()).Aggregate(0, (a, v) => HashCode.Combine(a, v.GetHashCode())),
            c => (c ?? new List<string>()).ToList()
        );

        builder.Property(p => p.TechStack)
            .HasConversion(
                v => JsonSerializer.Serialize(v, (JsonSerializerOptions?)null),
                v => JsonSerializer.Deserialize<List<string>>(v, (JsonSerializerOptions?)null) ?? new List<string>()
            )
            .HasColumnType("json")
            .Metadata.SetValueComparer(comparer);
    }
}
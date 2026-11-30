using System.ComponentModel.DataAnnotations;

namespace PetTracker.Models;

public record PetListItemDto(
    int Id, string Name, string? PhotoUrl, int Age,
    string? Diet, string? Allergies, string? Diseases,
    string? GeneralInfo, int? UserId);

public record PetDetailDto(
    int Id, string Name, string? PhotoUrl, int Age,
    string? Diet, string? Allergies, string? Diseases,
    string? GeneralInfo, int? UserId);

public class PetCreateDto
{
    [Required, MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [Range(0, 50)]
    public int Age { get; set; }

    [MaxLength(500)] public string? Diet { get; set; }
    [MaxLength(500)] public string? Allergies { get; set; }
    [MaxLength(500)] public string? Diseases { get; set; }
    [MaxLength(2000)] public string? GeneralInfo { get; set; }
    [MaxLength(500)] public string? PhotoUrl { get; set; }
}

public class PetUpdateDto
{
    [Required, MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [Range(0, 50)]
    public int Age { get; set; }

    [MaxLength(500)] public string? Diet { get; set; }
    [MaxLength(500)] public string? Allergies { get; set; }
    [MaxLength(500)] public string? Diseases { get; set; }
    [MaxLength(2000)] public string? GeneralInfo { get; set; }
}
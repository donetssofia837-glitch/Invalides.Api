using System.Text.Json.Serialization;

namespace Invalides.Api.Models;

/// <summary>
/// Профіль тварини.
/// </summary>
public class Pet
{
    /// <summary>Ідентифікатор тварини.</summary>
    public int Id { get; set; }

    /// <summary>Кличка тварини.</summary>
    public string Name { get; set; } = string.Empty;

    /// <summary>Шлях або посилання на фото.</summary>
    public string? PhotoUrl { get; set; }

    /// <summary>Вік у роках.</summary>
    public int Age { get; set; }

    /// <summary>Дієта (чим і як годувати).</summary>
    public string? Diet { get; set; }

    /// <summary>Алергії.</summary>
    public string? Allergies { get; set; }

    /// <summary>Хвороби.</summary>
    public string? Diseases { get; set; }

    /// <summary>Загальна інформація.</summary>
    public string? GeneralInfo { get; set; }

    /// <summary>Ідентифікатор власника (null у тестових тварин із сейдера).</summary>
    public int? UserId { get; set; }

    [JsonIgnore]
    public User? User { get; set; }
}
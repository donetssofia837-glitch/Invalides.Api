using System.ComponentModel.DataAnnotations;

namespace Invalides.Api.Models;

/// <summary>
/// Дані для додавання нової тварини (multipart/form-data).
/// </summary>
public class PetCreateDto
{
    /// <summary>Кличка тварини (обов'язково, до 100 символів).</summary>
    [Required, MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    /// <summary>Вік у роках (0-60).</summary>
    [Range(0, 60)]
    public int Age { get; set; }

    /// <summary>Дієта (чим і як годувати).</summary>
    public string? Diet { get; set; }

    /// <summary>Алергії.</summary>
    public string? Allergies { get; set; }

    /// <summary>Хвороби.</summary>
    public string? Diseases { get; set; }

    /// <summary>Загальна інформація.</summary>
    public string? GeneralInfo { get; set; }

    /// <summary>Файл фото (JPG або PNG, до 5 МБ).</summary>
    public IFormFile? Photo { get; set; }

    /// <summary>Готове посилання на фото (використовується, якщо файл не передано).</summary>
    public string? PhotoUrl { get; set; }
}
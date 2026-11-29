using System.ComponentModel.DataAnnotations;

namespace Invalides.Api.Models;

/// <summary>
/// Дані для реєстрації.
/// </summary>
public class RegisterDto
{
    /// <summary>Email користувача (унікальний).</summary>
    [Required, EmailAddress]
    public string Email { get; set; } = string.Empty;

    /// <summary>Пароль (мінімум 6 символів).</summary>
    [Required, MinLength(6)]
    public string Password { get; set; } = string.Empty;
}

/// <summary>
/// Дані для входу.
/// </summary>
public class LoginDto
{
    /// <summary>Email користувача.</summary>
    [Required]
    public string Email { get; set; } = string.Empty;

    /// <summary>Пароль.</summary>
    [Required]
    public string Password { get; set; } = string.Empty;
}

/// <summary>
/// Дані для редагування тварини.
/// </summary>
public class PetUpdateDto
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

    /// <summary>Нове посилання на фото (якщо не вказано, фото не змінюється).</summary>
    public string? PhotoUrl { get; set; }
}
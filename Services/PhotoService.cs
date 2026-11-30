namespace PetTracker.Services;

public class PhotoService
{
    private static readonly string[] AllowedExtensions = { ".jpg", ".jpeg", ".png" };
    private const long MaxFileSize = 5 * 1024 * 1024; // 5 МБ

    private readonly string _dir;

    public PhotoService(IWebHostEnvironment env)
    {
        _dir = Path.Combine(env.WebRootPath ?? Path.Combine(env.ContentRootPath, "wwwroot"),
                            "images", "pets");
        Directory.CreateDirectory(_dir);
    }

    // Повертає (url, помилка)
    public async Task<(string? Url, string? Error)> SaveAsync(IFormFile file, CancellationToken ct)
    {
        if (file.Length == 0)
            return (null, "Файл порожній.");

        if (file.Length > MaxFileSize)
            return (null, "Файл завеликий (максимум 5 МБ).");

        var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!AllowedExtensions.Contains(ext))
            return (null, "Дозволені формати: .jpg, .jpeg, .png.");

        var fileName = $"{Guid.NewGuid():N}{ext}";
        await using var stream = File.Create(Path.Combine(_dir, fileName));
        await file.CopyToAsync(stream, ct);

        return ($"/images/pets/{fileName}", null);
    }

    // Видаляє лише завантажені файли (GUID-імена в images/pets)
    public void Delete(string? photoUrl)
    {
        if (string.IsNullOrWhiteSpace(photoUrl) || !photoUrl.StartsWith("/images/pets/"))
            return;

        var fileName = Path.GetFileName(photoUrl);
        if (!Guid.TryParseExact(Path.GetFileNameWithoutExtension(fileName), "N", out _))
            return;

        var path = Path.Combine(_dir, fileName);
        if (File.Exists(path)) File.Delete(path);
    }
}
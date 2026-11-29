using System.Security.Claims;
using Invalides.Api.Data;
using Invalides.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Invalides.Api.Controllers;

/// <summary>
/// Профілі тварин: перегляд, пошук, додавання, редагування та видалення.
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class PetsController : ControllerBase
{
    private const long MaxPhotoSize = 5 * 1024 * 1024; // 5 МБ
    private static readonly string[] AllowedExtensions = { ".jpg", ".jpeg", ".png" };

    private readonly AppDbContext _db;
    private readonly IWebHostEnvironment _env;

    public PetsController(AppDbContext db, IWebHostEnvironment env)
    {
        _db = db;
        _env = env;
    }

    private int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    /// <summary>
    /// Отримати список тварин (для головної сітки/галереї) з необов'язковим пошуком за кличкою.
    /// </summary>
    /// <param name="search">Частина клички (без урахування регістру). Якщо не вказано, повертаються всі тварини.</param>
    /// <returns>Список тварин, відсортований за кличкою.</returns>
    /// <response code="200">Список тварин (може бути порожнім).</response>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<Pet>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<Pet>>> GetAll([FromQuery] string? search)
    {
        var pets = await _db.Pets.AsNoTracking().OrderBy(p => p.Name).ToListAsync();

        if (!string.IsNullOrWhiteSpace(search))
        {
            pets = pets
                .Where(p => p.Name.Contains(search.Trim(), StringComparison.OrdinalIgnoreCase))
                .ToList();
        }

        return pets;
    }

    /// <summary>
    /// Отримати повні дані тварини (вік, дієта, алергії, хвороби) для модального вікна.
    /// </summary>
    /// <param name="id">Ідентифікатор тварини.</param>
    /// <response code="200">Дані тварини.</response>
    /// <response code="404">Тварину не знайдено.</response>
    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(Pet), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<Pet>> GetById(int id)
    {
        var pet = await _db.Pets.AsNoTracking().FirstOrDefaultAsync(p => p.Id == id);
        if (pet is null)
            return NotFound(new { message = $"Тварину з id={id} не знайдено" });

        return pet;
    }

    /// <summary>
    /// Додати нову тварину. Власником стає поточний користувач.
    /// </summary>
    /// <remarks>
    /// Запит у форматі multipart/form-data. Фото можна передати файлом (JPG/PNG, до 5 МБ)
    /// або готовим посиланням у полі PhotoUrl.
    /// </remarks>
    /// <response code="201">Тварину створено.</response>
    /// <response code="400">Некоректні дані або файл.</response>
    /// <response code="401">Потрібна авторизація.</response>
    [Authorize]
    [HttpPost]
    [Consumes("multipart/form-data")]
    [ProducesResponseType(typeof(Pet), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<Pet>> Create([FromForm] PetCreateDto dto)
    {
        string? photoUrl = dto.PhotoUrl;

        if (dto.Photo is { Length: > 0 })
        {
            if (dto.Photo.Length > MaxPhotoSize)
                return BadRequest(new { message = "Файл завеликий (максимум 5 МБ)" });

            var ext = Path.GetExtension(dto.Photo.FileName).ToLowerInvariant();
            if (!AllowedExtensions.Contains(ext))
                return BadRequest(new { message = "Дозволені лише файли JPG та PNG" });

            var webRoot = _env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot");
            var folder = Path.Combine(webRoot, "images", "pets");
            Directory.CreateDirectory(folder);

            var fileName = $"{Guid.NewGuid()}{ext}";
            await using (var stream = System.IO.File.Create(Path.Combine(folder, fileName)))
            {
                await dto.Photo.CopyToAsync(stream);
            }

            photoUrl = $"/images/pets/{fileName}";
        }

        var pet = new Pet
        {
            Name = dto.Name.Trim(),
            Age = dto.Age,
            Diet = dto.Diet,
            Allergies = dto.Allergies,
            Diseases = dto.Diseases,
            GeneralInfo = dto.GeneralInfo,
            PhotoUrl = photoUrl,
            UserId = CurrentUserId
        };

        _db.Pets.Add(pet);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = pet.Id }, pet);
    }

    /// <summary>
    /// Оновити дані тварини. Доступно лише власнику.
    /// </summary>
    /// <param name="id">Ідентифікатор тварини.</param>
    /// <param name="dto">Нові дані тварини.</param>
    /// <response code="200">Оновлені дані тварини.</response>
    /// <response code="401">Потрібна авторизація.</response>
    /// <response code="403">Тварина належить іншому користувачу.</response>
    /// <response code="404">Тварину не знайдено.</response>
    [Authorize]
    [HttpPut("{id:int}")]
    [ProducesResponseType(typeof(Pet), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<Pet>> Update(int id, [FromBody] PetUpdateDto dto)
    {
        var pet = await _db.Pets.FindAsync(id);
        if (pet is null)
            return NotFound(new { message = $"Тварину з id={id} не знайдено" });

        if (pet.UserId != CurrentUserId)
            return Forbid();

        pet.Name = dto.Name.Trim();
        pet.Age = dto.Age;
        pet.Diet = dto.Diet;
        pet.Allergies = dto.Allergies;
        pet.Diseases = dto.Diseases;
        pet.GeneralInfo = dto.GeneralInfo;
        pet.PhotoUrl = dto.PhotoUrl ?? pet.PhotoUrl;

        await _db.SaveChangesAsync();
        return pet;
    }

    /// <summary>
    /// Видалити тварину разом із файлом фото. Доступно лише власнику.
    /// </summary>
    /// <param name="id">Ідентифікатор тварини.</param>
    /// <response code="204">Тварину видалено.</response>
    /// <response code="401">Потрібна авторизація.</response>
    /// <response code="403">Тварина належить іншому користувачу.</response>
    /// <response code="404">Тварину не знайдено.</response>
    [Authorize]
    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(int id)
    {
        var pet = await _db.Pets.FindAsync(id);
        if (pet is null)
            return NotFound(new { message = $"Тварину з id={id} не знайдено" });

        if (pet.UserId != CurrentUserId)
            return Forbid();

        _db.Pets.Remove(pet);
        await _db.SaveChangesAsync();

        if (!string.IsNullOrEmpty(pet.PhotoUrl) && pet.PhotoUrl.StartsWith("/images/pets/"))
        {
            var webRoot = _env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot");
            var filePath = Path.Combine(webRoot, pet.PhotoUrl.TrimStart('/').Replace('/', Path.DirectorySeparatorChar));
            if (System.IO.File.Exists(filePath))
                System.IO.File.Delete(filePath);
        }

        return NoContent();
    }
}
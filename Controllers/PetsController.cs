using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PetTracker.Models;
using PetTracker.Services;

namespace PetTracker.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PetsController : ControllerBase
{
    private readonly JsonDataStore _store;
    private readonly PhotoService _photos;

    public PetsController(JsonDataStore store, PhotoService photos)
{
    _store = store;
    _photos = photos;
}
    private int? CurrentUserId =>
        int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var id) ? id : null;

    // GET /api/pets  або  /api/pets?search=рекс  (публічний)
    [HttpGet]
    public async Task<ActionResult<IEnumerable<PetListItemDto>>> GetPets([FromQuery] string? search)
    {
        var pets = await _store.ReadAsync(d => d.Pets.ToList());

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            pets = pets
                .Where(p => p.Name.Contains(term, StringComparison.CurrentCultureIgnoreCase))
                .ToList();
        }

        return Ok(pets.OrderBy(p => p.Name).Select(p => new PetListItemDto(
            p.Id, p.Name, p.PhotoUrl, p.Age,
            p.Diet, p.Allergies, p.Diseases, p.GeneralInfo, p.UserId)));
    }

    // GET /api/pets/5  (публічний)
    [HttpGet("{id:int}")]
    public async Task<ActionResult<PetDetailDto>> GetPet(int id)
    {
        var pet = await _store.ReadAsync(d => d.Pets.FirstOrDefault(p => p.Id == id));
        return pet is null ? NotFound() : Ok(ToDetailDto(pet));
    }

    // POST /api/pets  (тільки авторизований)
    [Authorize]
    [HttpPost]
    public async Task<ActionResult<PetDetailDto>> CreatePet(PetCreateDto dto)
    {
        var userId = CurrentUserId;

        var pet = await _store.WriteAsync(d =>
        {
            var p = new Pet
            {
                Id = d.NextPetId++,
                Name = dto.Name.Trim(),
                Age = dto.Age,
                Diet = dto.Diet,
                Allergies = dto.Allergies,
                Diseases = dto.Diseases,
                GeneralInfo = dto.GeneralInfo,
                PhotoUrl = dto.PhotoUrl,
                UserId = userId
            };
            d.Pets.Add(p);
            return p;
        });

        return CreatedAtAction(nameof(GetPet), new { id = pet.Id }, ToDetailDto(pet));
    }

    // PUT /api/pets/5  (тільки власник)
    [Authorize]
    [HttpPut("{id:int}")]
    public async Task<ActionResult<PetDetailDto>> UpdatePet(int id, PetUpdateDto dto)
    {
        var userId = CurrentUserId;

        var (status, pet) = await _store.WriteAsync(d =>
        {
            var p = d.Pets.FirstOrDefault(x => x.Id == id);
            if (p is null) return ("notfound", (Pet?)null);
            var isAdmin = User.IsInRole("Admin");
                if (userId is null || (!isAdmin && p.UserId != userId)) return ("forbid", (Pet?)null);

            p.Name = dto.Name.Trim();
            p.Age = dto.Age;
            p.Diet = dto.Diet;
            p.Allergies = dto.Allergies;
            p.Diseases = dto.Diseases;
            p.GeneralInfo = dto.GeneralInfo;
            return ("ok", p);
        });

        return status switch
        {
            "notfound" => NotFound(),
            "forbid" => Forbid(),
            _ => Ok(ToDetailDto(pet!))
        };
    }
// POST /api/pets/5/photo  (multipart/form-data, тільки власник)
[Authorize]
[HttpPost("{id:int}/photo")]
[Consumes("multipart/form-data")]
public async Task<ActionResult<PetDetailDto>> UploadPhoto(
    int id, IFormFile photo, CancellationToken ct)
{
    var userId = CurrentUserId;

    var existing = await _store.ReadAsync(d => d.Pets.FirstOrDefault(p => p.Id == id));
    if (existing is null) return NotFound();
    var isAdmin = User.IsInRole("Admin");
        if (userId is null || (!isAdmin && existing.UserId != userId)) return Forbid();

    var (url, error) = await _photos.SaveAsync(photo, ct);
    if (error is not null) return BadRequest(new { error });

    var oldUrl = existing.PhotoUrl;
    var pet = await _store.WriteAsync(d =>
    {
        var p = d.Pets.First(x => x.Id == id);
        p.PhotoUrl = url;
        return p;
    });

    _photos.Delete(oldUrl);
    return Ok(ToDetailDto(pet));
}
    // DELETE /api/pets/5  (тільки власник)
  
[Authorize]
[HttpDelete("{id:int}")]
public async Task<IActionResult> DeletePet(int id)
{
    var userId = CurrentUserId;

    var (status, photoUrl) = await _store.WriteAsync(d =>
    {
        var p = d.Pets.FirstOrDefault(x => x.Id == id);
        if (p is null) return ("notfound", (string?)null);
        var isAdmin = User.IsInRole("Admin");
                if (userId is null || (!isAdmin && p.UserId != userId)) return ("forbid", (string?)null);

        d.Pets.Remove(p);
        return ("ok", p.PhotoUrl);
    });

    if (status == "notfound") return NotFound();
    if (status == "forbid") return Forbid();

    _photos.Delete(photoUrl);
    return NoContent();
}

    private static PetDetailDto ToDetailDto(Pet p) => new(
        p.Id, p.Name, p.PhotoUrl, p.Age,
        p.Diet, p.Allergies, p.Diseases, p.GeneralInfo, p.UserId);
 
}
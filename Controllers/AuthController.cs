using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using PetTracker.Models;
using PetTracker.Services;

namespace PetTracker.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly JsonDataStore _store;
    private readonly IConfiguration _config;
    private readonly PasswordHasher<User> _hasher = new();

    public AuthController(JsonDataStore store, IConfiguration config)
    {
        _store = store;
        _config = config;
    }

    // POST /api/auth/register
    [HttpPost("register")]
    public async Task<ActionResult<AuthResponse>> Register(RegisterDto dto)
    {
        var email = dto.Email.Trim().ToLowerInvariant();

        var user = await _store.WriteAsync(d =>
        {
            if (d.Users.Any(u => u.Email == email)) return null;

            var u = new User { Id = d.NextUserId++, Name = dto.Name.Trim(), Email = email };
            u.PasswordHash = _hasher.HashPassword(u, dto.Password);
            d.Users.Add(u);
            return u;
        });

        if (user is null)
            return Conflict(new { error = "Користувач з такою поштою вже існує." });

        return Ok(new AuthResponse(CreateToken(user), user.Id, user.Name, user.Email));
    }

    // POST /api/auth/login
    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login(LoginDto dto)
    {
        var email = dto.Email.Trim().ToLowerInvariant();
        var user = await _store.ReadAsync(d => d.Users.FirstOrDefault(u => u.Email == email));

        if (user is null ||
            _hasher.VerifyHashedPassword(user, user.PasswordHash, dto.Password)
                == PasswordVerificationResult.Failed)
            return Unauthorized(new { error = "Невірна пошта або пароль." });

        return Ok(new AuthResponse(CreateToken(user), user.Id, user.Name, user.Email));
    }

    private string CreateToken(User user)
    {
        var jwt = _config.GetSection("Jwt");
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt["Key"]!));

        var claimsList = new List<Claim>
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Email, user.Email)
        };
        if (string.Equals(user.Email, "donetssofia837@gmail.com", StringComparison.OrdinalIgnoreCase))
        {
            claimsList.Add(new Claim(ClaimTypes.Role, "Admin"));
        }
        var claims = claimsList.ToArray();

        var token = new JwtSecurityToken(
            issuer: jwt["Issuer"],
            audience: jwt["Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(int.Parse(jwt["ExpiresMinutes"] ?? "120")),
            signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256));

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
using Invalides.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace Invalides.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Pet> Pets => Set<Pet>();
    public DbSet<User> Users => Set<User>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>()
            .HasIndex(u => u.Email)
            .IsUnique();

        modelBuilder.Entity<Pet>()
            .HasOne(p => p.User)
            .WithMany(u => u.Pets)
            .HasForeignKey(p => p.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        // Індекс для швидкого сортування та пошуку за кличкою
        modelBuilder.Entity<Pet>()
            .HasIndex(p => p.Name);

        modelBuilder.Entity<Pet>().HasData(
            new Pet
            {
                Id = 1,
                Name = "Рекс",
                Age = 4,
                PhotoUrl = "/images/pets/rex.jpg",
                Diet = "Сухий корм 2 рази на день",
                Allergies = "Курка",
                Diseases = "Немає",
                GeneralInfo = "Активний, добре ладнає з дітьми"
            },
            new Pet
            {
                Id = 2,
                Name = "Мурка",
                Age = 2,
                PhotoUrl = "/images/pets/murka.jpg",
                Diet = "Вологий корм",
                Allergies = "Немає",
                Diseases = "Хронічний гастрит",
                GeneralInfo = "Спокійна, домашня"
            },
            new Pet
            {
                Id = 3,
                Name = "Бобик",
                Age = 7,
                PhotoUrl = "/images/pets/bobik.jpg",
                Diet = "Дієтичний корм",
                Allergies = "Зернові",
                Diseases = "Артрит",
                GeneralInfo = "Потребує спокою та уваги"
            }
        );
    }
}
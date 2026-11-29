using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Invalides.Api.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Pets",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    Name = table.Column<string>(type: "TEXT", nullable: false),
                    PhotoUrl = table.Column<string>(type: "TEXT", nullable: true),
                    Age = table.Column<int>(type: "INTEGER", nullable: false),
                    Diet = table.Column<string>(type: "TEXT", nullable: true),
                    Allergies = table.Column<string>(type: "TEXT", nullable: true),
                    Diseases = table.Column<string>(type: "TEXT", nullable: true),
                    GeneralInfo = table.Column<string>(type: "TEXT", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Pets", x => x.Id);
                });

            migrationBuilder.InsertData(
                table: "Pets",
                columns: new[] { "Id", "Age", "Allergies", "Diet", "Diseases", "GeneralInfo", "Name", "PhotoUrl" },
                values: new object[,]
                {
                    { 1, 4, "Курка", "Сухий корм 2 рази на день", "Немає", "Активний, добре ладнає з дітьми", "Рекс", "/images/pets/rex.jpg" },
                    { 2, 2, "Немає", "Вологий корм", "Хронічний гастрит", "Спокійна, домашня", "Мурка", "/images/pets/murka.jpg" },
                    { 3, 7, "Зернові", "Дієтичний корм", "Артрит", "Потребує спокою та уваги", "Бобик", "/images/pets/bobik.jpg" }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Pets");
        }
    }
}

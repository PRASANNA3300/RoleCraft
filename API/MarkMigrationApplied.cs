using Microsoft.EntityFrameworkCore;
using RoleMenuAPI.Infrastructure.Data;

// Simple program to mark migration as applied
var connectionString = "Host=localhost;Port=3300;Database=AugmentDatabase;Username=postgres;Password=3300";

var optionsBuilder = new DbContextOptionsBuilder<ApplicationDbContext>();
optionsBuilder.UseNpgsql(connectionString);

using var context = new ApplicationDbContext(optionsBuilder.Options);

try
{
    // Check if migration history table exists and create if not
    await context.Database.ExecuteSqlRawAsync(@"
        CREATE TABLE IF NOT EXISTS ""__EFMigrationsHistory"" (
            ""MigrationId"" character varying(150) NOT NULL,
            ""ProductVersion"" character varying(32) NOT NULL,
            CONSTRAINT ""PK___EFMigrationsHistory"" PRIMARY KEY (""MigrationId"")
        );
    ");

    // Insert the migration record
    await context.Database.ExecuteSqlRawAsync(@"
        INSERT INTO ""__EFMigrationsHistory"" (""MigrationId"", ""ProductVersion"")
        VALUES ('20250820081156_InitialPostgreSQLMigration', '9.0.8')
        ON CONFLICT (""MigrationId"") DO NOTHING;
    ");

    Console.WriteLine("Migration marked as applied successfully!");
}
catch (Exception ex)
{
    Console.WriteLine($"Error: {ex.Message}");
}
